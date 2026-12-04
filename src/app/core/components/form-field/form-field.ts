import { NgComponentOutlet } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  TemplateRef,
  Type,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { HlmDatePickerImports } from '@spartan-ng/helm/date-picker';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmLabel } from '@spartan-ng/helm/label';
import { HlmSelectImports } from '@spartan-ng/helm/select';
import { HlmTextareaImports } from '@spartan-ng/helm/textarea';
import type { BrnTooltipType } from '@spartan-ng/brain/tooltip';
import { HlmTooltipImports } from '@spartan-ng/helm/tooltip';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCircleQuestionMark } from '@ng-icons/lucide';
import { DateUtil } from '../../utils/date.util';
import { AsyncCombobox } from '../async-combobox';
import { NumberInput } from '../number-input';
import { FILE_UPLOADER_DEFAULTS, FileUploader } from '../file-uploader';
import { SINGLE_IMAGE_DEFAULTS, SingleImage } from '../single-image';
import { asyncComboboxPropsFromField } from './form-field-async-combobox.types';
import {
  FormFieldInformationContent,
  FormFieldOption,
  FormFieldType,
} from './form-field.types';

let nextId = 0;

@Component({
  selector: 'app-form-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    NgComponentOutlet,
    HlmInputImports,
    HlmLabel,
    HlmSelectImports,
    HlmTextareaImports,
    HlmTooltipImports,
    NgIcon,
    SingleImage,
    FileUploader,
    AsyncCombobox,
    NumberInput,
    HlmDatePickerImports,
  ],
  providers: [provideIcons({ lucideCircleQuestionMark })],
  templateUrl: './form-field.html',
  host: { class: 'block' },
})
export class FormField {
  readonly control = input.required<FormControl>();
  readonly type = input<FormFieldType>('text');
  readonly label = input<string>('');
  readonly isRequired = input<boolean>(false);
  readonly placeholder = input<string>('');
  readonly hint = input<string>('');
  readonly withInformation = input(false, { transform: booleanAttribute });
  readonly informationContent = input<FormFieldInformationContent | undefined>(undefined);
  readonly errorMessages = input<Partial<Record<string, string>>>({});
  readonly options = input<FormFieldOption[]>([]);
  readonly fieldProps = input<Record<string, unknown>>({});
  /** Opsional: id kontrol. Berguna untuk type="custom" agar label `for` nyambung. */
  readonly inputId = input<string>('');

  private readonly autoId = `app-form-field-${nextId++}`;
  private readonly informationComponentTooltip =
    viewChild<TemplateRef<void>>('informationComponentTooltip');

  protected readonly id = computed(() => this.inputId() || this.autoId);
  protected readonly informationId = computed(() => `${this.id()}-information`);

  protected readonly showInformation = computed(() => {
    if (!this.withInformation()) return false;
    const content = this.informationContent();
    if (content == null) return false;
    if (typeof content === 'string') return content.trim().length > 0;
    return true;
  });

  protected readonly informationComponent = computed((): Type<unknown> | null => {
    const content = this.informationContent();
    if (!this.showInformation() || content == null) return null;
    if (typeof content === 'string' || content instanceof TemplateRef) return null;
    return content;
  });

  protected readonly informationTooltip = computed((): BrnTooltipType => {
    if (!this.showInformation()) return null;
    const content = this.informationContent();
    if (content == null) return null;
    if (typeof content === 'string') return content;
    if (content instanceof TemplateRef) return content as TemplateRef<void>;
    return this.informationComponentTooltip() ?? null;
  });
  protected readonly hintId = computed(() => `${this.id()}-hint`);
  protected readonly errorId = computed(() => `${this.id()}-error`);

  private readonly controlState = toSignal(
    toObservable(this.control).pipe(switchMap((c) => c.events.pipe(startWith(null)))),
  );

  protected readonly error = computed<string | null>(() => {
    this.controlState();
    const c = this.control();
    if (!c.invalid || !(c.touched || c.dirty)) return null;
    const key = Object.keys(c.errors ?? {})[0];
    return (
      this.errorMessages()[key] ??
      (c.errors?.[key] as { message?: string } | undefined)?.message ??
      'Input tidak valid'
    );
  });

  protected readonly describedBy = computed(() =>
    this.error() ? this.errorId() : this.hint() ? this.hintId() : null,
  );

  protected readonly props = computed(() => this.fieldProps());

  protected readonly selectItemToString = (value: unknown): string =>
    this.options().find((option) => String(option.value) === String(value))?.label ?? '';

  protected readonly fileUploaderProps = computed(() => {
    const p = this.fieldProps();
    return {
      allowedExtensions:
        (p['allowedExtensions'] as string[] | undefined) ?? [...FILE_UPLOADER_DEFAULTS.allowedExtensions],
      allowedMimeTypes: (p['allowedMimeTypes'] as string[] | undefined) ?? [],
      maxSizeMb: (p['maxSizeMb'] as number | undefined) ?? FILE_UPLOADER_DEFAULTS.maxSizeMb,
      placeholderText:
        (p['placeholderText'] as string | undefined) ??
        (this.placeholder() || FILE_UPLOADER_DEFAULTS.placeholderText),
    };
  });

  protected readonly uploaderProps = computed(() => {
    const p = this.fieldProps();
    return {
      accept: (p['accept'] as string | undefined) ?? SINGLE_IMAGE_DEFAULTS.accept,
      maxSizeMb: (p['maxSizeMb'] as number | undefined) ?? SINGLE_IMAGE_DEFAULTS.maxSizeMb,
      placeholderText:
        (p['placeholderText'] as string | undefined) ??
        (this.placeholder() || SINGLE_IMAGE_DEFAULTS.placeholderText),
    };
  });

  protected readonly isDisabled = computed(() => {
    this.controlState();
    return this.control().disabled;
  });

  protected readonly imageControl = computed(
    () => this.control() as FormControl<File | string | null>,
  );

  protected readonly fileControl = computed(() => this.control() as FormControl<File | null>);

  protected readonly asyncComboboxField = computed(() =>
    asyncComboboxPropsFromField(this.fieldProps()),
  );

  protected readonly asyncComboboxPlaceholder = computed(
    () => this.placeholder() || 'Search...',
  );

  protected readonly numberControl = computed(() => this.control() as FormControl<number | null>);

  protected readonly numberInputProps = computed(() => {
    const p = this.fieldProps();
    return {
      decimal: typeof p['decimal'] === 'number' ? p['decimal'] : 0,
      allowNegative: p['allowNegative'] !== false,
      min: typeof p['min'] === 'number' ? p['min'] : undefined,
      max: typeof p['max'] === 'number' ? p['max'] : undefined,
      prefix: typeof p['prefix'] === 'string' ? p['prefix'] : '',
      suffix: typeof p['suffix'] === 'string' ? p['suffix'] : '',
      format: p['format'] as string | undefined,
    };
  });

  protected readonly dateControl = computed(() => this.control() as FormControl<Date | null>);

  protected readonly dateRangeControl = computed(
    () => this.control() as FormControl<[Date, Date] | null>,
  );

  protected readonly dateFieldProps = computed(() => {
    const p = this.fieldProps();
    const formatDate = p['formatDate'];
    const formatDates = p['formatDates'];
    return {
      min: p['min'] instanceof Date ? p['min'] : undefined,
      max: p['max'] instanceof Date ? p['max'] : undefined,
      captionLayout: captionLayout(p['captionLayout']),
      autoCloseOnSelect: p['autoCloseOnSelect'] !== false,
      autoCloseOnEndSelection: p['autoCloseOnEndSelection'] !== false,
      formatDate:
        typeof formatDate === 'function' ? (formatDate as (date: Date) => string) : formatFormDate,
      formatDates:
        typeof formatDates === 'function'
          ? (formatDates as (dates: [Date | null, Date | null]) => string)
          : formatFormDateRange,
    };
  });
}

const CAPTION_LAYOUTS = ['dropdown', 'label', 'dropdown-months', 'dropdown-years'] as const;

function captionLayout(value: unknown): (typeof CAPTION_LAYOUTS)[number] {
  return CAPTION_LAYOUTS.includes(value as (typeof CAPTION_LAYOUTS)[number])
    ? (value as (typeof CAPTION_LAYOUTS)[number])
    : 'label';
}

function formatFormDate(date: Date): string {
  return DateUtil.formatDate(date);
}

function formatFormDateRange(dates: [Date | null, Date | null]): string {
  const [start, end] = dates;
  if (start && end) return `${formatFormDate(start)} - ${formatFormDate(end)}`;
  if (start) return formatFormDate(start);
  if (end) return formatFormDate(end);
  return '';
}