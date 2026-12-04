import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { FormControl } from '@angular/forms';
import { of, startWith, switchMap } from 'rxjs';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import {
  formatFileSize,
  getExtension,
  validateFile,
} from '../file-uploader/file-uploader.utils';
import { AttachmentItem } from './attachment-uploader.types';

export const ATTACHMENT_UPLOADER_DEFAULTS = {
  title: 'Lampiran',
  allowedExtensions: ['.pdf', '.xlsx', '.xls', '.docx', '.doc', '.png', '.jpg', '.jpeg', '.csv'],
  maxSizeMb: 10,
  maxFiles: null as number | null,
} as const;

const KIND_CLASSES: Record<string, string> = {
  pdf: 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300',
  xls: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  xlsx: 'bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300',
  csv: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
  doc: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  docx: 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300',
  png: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  jpg: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  jpeg: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
  webp: 'bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300',
};

/**
 * Panel lampiran multi-file: dropzone, daftar, hapus, batas jumlah/ukuran.
 * Binding: `FormControl<AttachmentItem[]>` (opsional) dan/atau `value` + `filesChange`.
 */
@Component({
  selector: 'app-attachment-uploader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmButtonImports, HlmBadgeImports],
  templateUrl: './attachment-uploader.html',
  host: { class: 'block' },
})
export class AttachmentUploader {
  readonly title = input<string>(ATTACHMENT_UPLOADER_DEFAULTS.title);
  /** `null` menyembunyikan badge keamanan di header. */
  readonly securityBadgeText = input<string | null>(null);
  readonly value = input<AttachmentItem[]>([]);
  readonly control = input<FormControl<AttachmentItem[] | null> | null>(null);
  readonly multiple = input(true, { transform: booleanAttribute });
  readonly allowedExtensions = input<string[]>([...ATTACHMENT_UPLOADER_DEFAULTS.allowedExtensions]);
  readonly maxSizeMb = input<number>(ATTACHMENT_UPLOADER_DEFAULTS.maxSizeMb);
  readonly maxFiles = input<number | null>(ATTACHMENT_UPLOADER_DEFAULTS.maxFiles);
  readonly disabled = input(false, { transform: booleanAttribute });

  readonly filesChange = output<AttachmentItem[]>();
  readonly validationError = output<string>();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');

  protected readonly dragging = signal(false);
  protected readonly formatFileSize = formatFileSize;

  private readonly state = toSignal(
    toObservable(this.control).pipe(
      switchMap((c) => (c ? c.events.pipe(startWith(null)) : of(null))),
    ),
  );

  protected readonly items = linkedSignal<AttachmentItem[]>(() => {
    this.state();
    return this.control()?.value ?? this.value() ?? [];
  });

  protected readonly isDisabled = computed(() => {
    this.state();
    return this.disabled() || !!this.control()?.disabled;
  });

  protected readonly totalSize = computed(() =>
    formatFileSize(this.items().reduce((sum, item) => sum + item.size, 0)),
  );

  protected readonly extensionBadges = computed(() =>
    this.allowedExtensions().map((e) => e.replace('.', '').toUpperCase()),
  );

  protected readonly acceptAttr = computed(() => this.allowedExtensions().join(','));

  private readonly now = signal(Date.now());

  constructor() {
    const timer = setInterval(() => this.now.set(Date.now()), 60_000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
  }

  protected kindOf(name: string): { label: string; classes: string } {
    const ext = getExtension(name).slice(1);
    return {
      label: ext ? ext.toUpperCase() : 'FILE',
      classes: KIND_CLASSES[ext] ?? 'bg-muted text-muted-foreground',
    };
  }

  protected metaLine(item: AttachmentItem): string {
    const uploaded = item.uploadedAt ? `Diunggah ${this.relativeTime(item.uploadedAt)}` : '';
    return [this.kindOf(item.name).label, formatFileSize(item.size), uploaded, item.status]
      .filter(Boolean)
      .join(' • ');
  }

  protected open(): void {
    if (!this.isDisabled()) this.fileInput().nativeElement.click();
  }

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = Array.from(input.files ?? []);
    input.value = '';
    this.addFiles(picked);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.isDisabled()) this.dragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    const zone = event.currentTarget as HTMLElement;
    if (!zone.contains(event.relatedTarget as Node | null)) this.dragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (!this.isDisabled()) this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  protected remove(id: string): void {
    this.commit(this.items().filter((item) => item.id !== id));
  }

  protected clearAll(): void {
    this.commit([]);
  }

  private rules() {
    return {
      allowedExtensions: this.allowedExtensions(),
      allowedMimeTypes: [] as string[],
      maxSizeMb: this.maxSizeMb(),
    };
  }

  private addFiles(incoming: File[]): void {
    if (!incoming.length || this.isDisabled()) return;

    const batch = this.multiple() ? incoming : incoming.slice(0, 1);
    const errors: string[] = [];
    let accepted: AttachmentItem[] = [];

    for (const file of batch) {
      const rejection = validateFile(file, this.rules());
      if (rejection) {
        errors.push(rejection.message);
        continue;
      }
      accepted.push({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        file,
        uploadedAt: new Date(),
        status: 'Ready',
      });
    }

    const current = this.multiple() ? this.items() : [];
    const limit = this.maxFiles();
    if (limit !== null) {
      const room = Math.max(0, limit - current.length);
      if (accepted.length > room) {
        if (room === 0) {
          errors.push(`Maksimal ${limit} file.`);
        } else {
          errors.push(
            `Maksimal ${limit} file; ${accepted.length - room} file tidak ditambahkan.`,
          );
        }
        accepted = accepted.slice(0, room);
      }
    }

    if (accepted.length) {
      this.commit(this.multiple() ? [...current, ...accepted] : accepted);
    }
    if (errors.length) this.validationError.emit(errors.join(' '));
  }

  private commit(next: AttachmentItem[]): void {
    this.items.set(next);
    const control = this.control();
    if (control) {
      control.setValue(next);
      control.markAsDirty();
      control.markAsTouched();
    }
    this.filesChange.emit(next);
  }

  private relativeTime(date: Date): string {
    const minutes = Math.floor((this.now() - date.getTime()) / 60_000);
    if (minutes < 1) return 'baru saja';
    if (minutes < 60) return `${minutes} mnt lalu`;
    const hours = Math.floor(minutes / 60);
    return hours < 24 ? `${hours} jam lalu` : date.toLocaleDateString();
  }
}