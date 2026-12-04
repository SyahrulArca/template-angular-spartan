import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  computed,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideTrash2, lucideUpload } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { startWith, switchMap } from 'rxjs';
import {
  DEFAULT_ALLOWED_EXTENSIONS,
  FileRejection,
  formatFileSize,
  getFileTypeLabel,
  validateFile,
} from './file-uploader.utils';

export const FILE_UPLOADER_DEFAULTS = {
  allowedExtensions: DEFAULT_ALLOWED_EXTENSIONS,
  maxSizeMb: 10,
  placeholderText: 'Pilih atau tarik file ke sini',
} as const;

/** Satu file saja. Value: `File | null`. Error: `fileType`, `maxSize` + `message`. */
@Component({
  selector: 'app-file-uploader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, NgIcon],
  providers: [provideIcons({ lucideTrash2, lucideUpload })],
  templateUrl: './file-uploader.html',
  host: { class: 'block' },
})
export class FileUploader {
  readonly control = input.required<FormControl<File | null>>();
  readonly allowedExtensions = input<string[]>([...DEFAULT_ALLOWED_EXTENSIONS]);
  readonly allowedMimeTypes = input<string[]>([]);
  readonly maxSizeMb = input<number>(FILE_UPLOADER_DEFAULTS.maxSizeMb);
  readonly placeholderText = input<string>(FILE_UPLOADER_DEFAULTS.placeholderText);
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly inputId = input<string>('');
  readonly ariaDescribedby = input<string | null>(null);
  /** `false` saat dibungkus `app-form-field` — error ditampilkan di wrapper. */
  readonly showErrors = input(true, { transform: booleanAttribute });

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  protected readonly dragging = signal(false);

  private readonly state = toSignal(
    toObservable(this.control).pipe(switchMap((c) => c.events.pipe(startWith(null)))),
  );

  protected readonly isDisabled = computed(() => {
    this.state();
    return this.disabled() || this.control().disabled;
  });

  protected readonly file = computed(() => {
    this.state();
    return this.control().value;
  });

  protected readonly acceptAttr = computed(() => this.allowedExtensions().join(','));

  protected readonly extensionsLabel = computed(() => this.allowedExtensions().join(', '));

  protected readonly inlineError = computed<string | null>(() => {
    this.state();
    if (!this.showErrors()) return null;
    const c = this.control();
    if (!c.invalid || !(c.touched || c.dirty)) return null;
    const key = Object.keys(c.errors ?? {})[0];
    return (c.errors?.[key] as { message?: string } | undefined)?.message ?? null;
  });

  protected readonly formatSize = formatFileSize;
  protected readonly typeLabel = getFileTypeLabel;

  protected open(): void {
    if (this.isDisabled()) return;
    this.fileInput().nativeElement.click();
  }

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.setFile(input.files?.[0]);
    input.value = '';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.isDisabled()) this.dragging.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (!this.isDisabled()) this.setFile(event.dataTransfer?.files?.[0]);
  }

  protected remove(): void {
    const control = this.control();
    control.setValue(null);
    control.setErrors(null);
    control.markAsDirty();
    control.markAsTouched();
  }

  private rules() {
    return {
      allowedExtensions: this.allowedExtensions(),
      allowedMimeTypes: this.allowedMimeTypes(),
      maxSizeMb: this.maxSizeMb(),
    };
  }

  private setFile(file: File | undefined): void {
    if (!file) return;
    const control = this.control();
    control.markAsTouched();
    control.markAsDirty();

    const rejection = validateFile(file, this.rules());
    if (rejection) {
      this.applyRejection(rejection);
      return;
    }

    control.setErrors(null);
    control.setValue(file);
  }

  private applyRejection(rejection: FileRejection): void {
    const control = this.control();
    control.setErrors({ [rejection.key]: { message: rejection.message } });
    control.markAsTouched();
    control.markAsDirty();
  }
}