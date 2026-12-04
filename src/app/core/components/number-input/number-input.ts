import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  forwardRef,
  inject,
  input,
  numberAttribute,
  signal,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { HlmInputImports } from '@spartan-ng/helm/input';
import { HlmInputGroupImports } from '@spartan-ng/helm/input-group';
import type { TemplateFormatNumber } from '../../constanta/number-template';
import { NumberFormatContextService } from '../../services/number.service';
import {
  caretAfterFormat,
  countSignificantUnits,
  formatEditableNumber,
  parseEditableNumber,
  resolveNumberTemplate,
  sanitizeTypedText,
} from './number-input.util';

const CONTROL_KEYS = new Set([
  'Backspace',
  'Delete',
  'ArrowLeft',
  'ArrowRight',
  'ArrowUp',
  'ArrowDown',
  'Tab',
  'Home',
  'End',
  'Enter',
]);

let nextInputId = 0;

@Component({
  selector: 'app-number-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmInputImports, HlmInputGroupImports],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => NumberInput),
      multi: true,
    },
  ],
  templateUrl: './number-input.html',
  host: { class: 'block w-full min-w-0' },
})
export class NumberInput implements ControlValueAccessor {
  private readonly numberFormat = inject(NumberFormatContextService);

  readonly inputId = input('');
  readonly placeholder = input('');
  readonly decimal = input(0, { transform: numberAttribute });
  readonly allowNegative = input(true, { transform: booleanAttribute });
  readonly min = input<number | undefined>(undefined, { transform: (v) => (v === undefined ? undefined : Number(v)) });
  readonly max = input<number | undefined>(undefined, { transform: (v) => (v === undefined ? undefined : Number(v)) });
  readonly format = input<string | TemplateFormatNumber | undefined>(undefined);
  readonly prefix = input('');
  readonly suffix = input('');
  readonly ariaDescribedby = input<string | null>(null);
  readonly ariaInvalid = input<boolean | undefined>(undefined);

  private readonly autoInputId = `app-number-input-${nextInputId++}`;

  protected readonly resolvedInputId = computed(() => this.inputId() || this.autoInputId);

  private readonly modelValue = signal<number | null>(null);
  protected readonly displayText = signal('');
  protected readonly isDisabled = signal(false);

  private onChange: (value: number | null) => void = () => {};
  private onTouched: () => void = () => {};

  private readonly separators = computed(() => {
    this.numberFormat.format();
    return resolveNumberTemplate(this.format(), this.numberFormat.format());
  });

  constructor() {
    effect(() => {
      this.separators();
      this.syncDisplayFromModel();
    });
  }

  writeValue(value: number | null): void {
    this.modelValue.set(normalizeModel(value));
    this.syncDisplayFromModel();
  }

  registerOnChange(fn: (value: number | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.isDisabled.set(isDisabled);
  }

  protected onBlur(): void {
    this.onTouched();
    this.syncDisplayFromModel();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    if (CONTROL_KEYS.has(event.key)) {
      return;
    }
    if (event.key.length === 1 && !isAllowedChar(event.key, this.separators().decimal_separator, this.decimal(), this.allowNegative())) {
      event.preventDefault();
    }
  }

  protected onPaste(event: ClipboardEvent): void {
    event.preventDefault();
    const pasted = event.clipboardData?.getData('text') ?? '';
    const input = event.target as HTMLInputElement;
    this.applyRawInput(input, pasted);
  }

  protected onInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.applyRawInput(input, input.value);
  }

  private applyRawInput(input: HTMLInputElement, raw: string): void {
    const caret = input.selectionStart ?? raw.length;
    const before = raw.slice(0, caret);
    const significantBefore = countSignificantUnits(before, before.length);

    const { thousand_separator, decimal_separator } = this.separators();
    const maxDecimals = Math.max(0, this.decimal());
    const sanitized = sanitizeTypedText(
      raw,
      thousand_separator,
      decimal_separator,
      this.allowNegative(),
      maxDecimals,
    );
    let nextValue = parseEditableNumber(sanitized, thousand_separator, decimal_separator);
    nextValue = clampNumber(nextValue, this.min(), this.max());

    this.modelValue.set(nextValue);
    const formatted = formatDisplay(nextValue, this.separators(), maxDecimals);
    this.displayText.set(formatted);
    this.onChange(nextValue);

    queueMicrotask(() => {
      input.value = formatted;
      const nextCaret = caretAfterFormat(formatted, significantBefore);
      input.setSelectionRange(nextCaret, nextCaret);
    });
  }

  private syncDisplayFromModel(): void {
    const maxDecimals = Math.max(0, this.decimal());
    this.displayText.set(formatDisplay(this.modelValue(), this.separators(), maxDecimals));
  }
}

function normalizeModel(value: number | null | undefined): number | null {
  if (value === null || value === undefined || Number.isNaN(value)) {
    return null;
  }
  return value;
}

function formatDisplay(
  value: number | null,
  template: { thousand_separator: string; decimal_separator: string },
  maxDecimals: number,
): string {
  if (value === null) {
    return '';
  }
  return formatEditableNumber(value, template.thousand_separator, template.decimal_separator, maxDecimals);
}

function clampNumber(
  value: number | null,
  min: number | undefined,
  max: number | undefined,
): number | null {
  if (value === null) {
    return null;
  }
  let next = value;
  if (min !== undefined && next < min) {
    next = min;
  }
  if (max !== undefined && next > max) {
    next = max;
  }
  return next;
}

function isAllowedChar(
  char: string,
  decimalSep: string,
  maxDecimals: number,
  allowNegative: boolean,
): boolean {
  if (char >= '0' && char <= '9') {
    return true;
  }
  if (allowNegative && char === '-') {
    return true;
  }
  if (maxDecimals > 0 && (char === decimalSep || char === '.' || char === ',')) {
    return true;
  }
  return false;
}