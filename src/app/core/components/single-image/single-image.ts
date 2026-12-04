import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { startWith, switchMap } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';

export const SINGLE_IMAGE_DEFAULTS = {
  accept: 'image/png,image/jpeg,image/webp',
  maxSizeMb: 2,
  placeholderText: 'Pilih atau tarik gambar ke sini',
} as const;

/** Value: `File` (baru) | `string` (URL) | `null`. Error klien: `invalidType`, `maxSize`. */
@Component({
  selector: 'app-single-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports],
  templateUrl: './single-image.html',
  host: { class: 'block' },
})
export class SingleImage {
  readonly control = input.required<FormControl<File | string | null>>();
  readonly variant = input<'avatar' | 'regular'>('regular');
  readonly accept = input<string>(SINGLE_IMAGE_DEFAULTS.accept);
  readonly maxSizeMb = input<number>(SINGLE_IMAGE_DEFAULTS.maxSizeMb);
  readonly placeholderText = input<string>(SINGLE_IMAGE_DEFAULTS.placeholderText);
  readonly disabled = input<boolean>(false);
  readonly inputId = input<string>('');
  readonly ariaDescribedby = input<string | null>(null);

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  private objectUrl: string | null = null;

  protected readonly dragging = signal(false);

  private readonly state = toSignal(
    toObservable(this.control).pipe(switchMap((c) => c.events.pipe(startWith(null)))),
  );

  private readonly value = computed(() => {
    this.state();
    return this.control().value;
  });

  protected readonly isDisabled = computed(() => {
    this.state();
    return this.disabled() || this.control().disabled;
  });

  protected readonly preview = computed<string | null>(() => {
    const value = this.value();
    this.revokeObjectUrl();
    if (value instanceof File) return (this.objectUrl = URL.createObjectURL(value));
    return value || null;
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => this.revokeObjectUrl());
  }

  protected open(): void {
    this.fileInput().nativeElement.click();
  }

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.handleFile(input.files?.[0]);
    input.value = '';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.isDisabled()) this.dragging.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (!this.isDisabled()) this.handleFile(event.dataTransfer?.files?.[0]);
  }

  protected remove(): void {
    const control = this.control();
    control.setValue(null);
    control.markAsDirty();
    control.markAsTouched();
  }

  private handleFile(file: File | undefined): void {
    if (!file) return;
    const control = this.control();
    control.markAsTouched();
    control.markAsDirty();

    if (!this.isAccepted(file)) {
      control.setErrors({ invalidType: { accept: this.accept(), actual: file.type } });
      return;
    }
    const maxBytes = this.maxSizeMb() * 1024 * 1024;
    if (file.size > maxBytes) {
      control.setErrors({ maxSize: { maxMb: this.maxSizeMb(), actualBytes: file.size } });
      return;
    }
    control.setValue(file);
  }

  private isAccepted(file: File): boolean {
    const tokens = this.accept()
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
    if (tokens.length === 0) return true;
    const name = file.name.toLowerCase();
    return tokens.some((t) =>
      t.startsWith('.')
        ? name.endsWith(t)
        : t.endsWith('/*')
          ? file.type.startsWith(t.slice(0, -1))
          : file.type === t,
    );
  }

  private revokeObjectUrl(): void {
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = null;
  }
}