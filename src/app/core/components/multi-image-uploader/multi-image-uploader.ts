import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CdkDrag, CdkDragDrop, CdkDropList, moveItemInArray } from '@angular/cdk/drag-drop';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucidePlus } from '@ng-icons/lucide';
import { formatFileSize, isSameFile } from '../file-uploader/file-uploader.utils';
import { ImageCard } from './components/image-card/image-card';
import { ImagePreviewDialog } from './components/image-preview-dialog/image-preview-dialog';
import {
  DEFAULT_MULTI_IMAGE_CONFIG,
  ImageItem,
  MultiImageUploaderConfig,
} from './multi-image-uploader.types';
import { matchesAccept, normalizePrimary, removeImage, setPrimary } from './multi-image-uploader.utils';

/** Terkontrol: `[images]` + `(imagesChange)`. Parent mengurus upload/persistensi. */
@Component({
  selector: 'app-multi-image-uploader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CdkDropList, CdkDrag, NgIcon, ImageCard, ImagePreviewDialog],
  providers: [provideIcons({ lucidePlus })],
  templateUrl: './multi-image-uploader.html',
  host: { class: 'block' },
})
export class MultiImageUploader {
  readonly images = input<ImageItem[]>([]);
  readonly config = input<MultiImageUploaderConfig>({});

  readonly imagesChange = output<ImageItem[]>();
  readonly onAdd = output<ImageItem[]>();
  readonly onRemove = output<ImageItem>();
  readonly onReorder = output<ImageItem[]>();
  readonly onPrimaryChange = output<ImageItem>();
  readonly onPreview = output<ImageItem>();

  private readonly fileInput = viewChild.required<ElementRef<HTMLInputElement>>('fileInput');
  private readonly createdUrls = new Set<string>();

  protected readonly errors = signal<string[]>([]);
  protected readonly fileDragging = signal(false);
  protected readonly previewOpen = signal(false);
  protected readonly previewIndex = signal(0);

  protected readonly cfg = computed(() => ({ ...DEFAULT_MULTI_IMAGE_CONFIG, ...this.config() }));
  protected readonly items = computed(() =>
    normalizePrimary(this.images(), this.cfg().primaryFollowsOrder),
  );

  protected readonly limit = computed(() => (this.cfg().multiple ? this.cfg().maxFiles : 1));
  protected readonly canEdit = computed(() => !this.cfg().disabled && !this.cfg().readonly);
  protected readonly canAddMore = computed(() => this.canEdit() && this.items().length < this.limit());
  protected readonly canSort = computed(
    () => this.canEdit() && this.cfg().sortable && this.items().length > 1,
  );
  protected readonly canSetPrimary = computed(
    () => this.canEdit() && this.cfg().showPrimaryAction && !this.cfg().primaryFollowsOrder,
  );
  protected readonly canPreview = computed(() => this.cfg().showPreview && !this.cfg().disabled);

  protected readonly formatsLabel = computed(() =>
    this.cfg()
      .accept.split(',')
      .map((t) => t.trim().replace(/^image\//, '').toUpperCase())
      .join(', '),
  );
  protected readonly tileHint = computed(
    () => `${this.items().length}/${this.limit()} · Maks. ${formatFileSize(this.cfg().maxFileSize)}`,
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => this.createdUrls.forEach((url) => URL.revokeObjectURL(url)));
  }

  protected openPicker(): void {
    if (this.canAddMore()) this.fileInput().nativeElement.click();
  }

  protected onInputChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const picked = Array.from(input.files ?? []);
    input.value = '';
    this.addFiles(picked);
  }

  protected onFileDragOver(event: DragEvent): void {
    if (!this.hasFiles(event)) return;
    event.preventDefault();
    this.fileDragging.set(this.canAddMore());
  }

  protected onFileDragLeave(event: DragEvent): void {
    const zone = event.currentTarget as HTMLElement;
    if (!zone.contains(event.relatedTarget as Node | null)) this.fileDragging.set(false);
  }

  protected onFileDrop(event: DragEvent): void {
    if (!this.hasFiles(event)) return;
    event.preventDefault();
    this.fileDragging.set(false);
    if (this.canEdit()) this.addFiles(Array.from(event.dataTransfer?.files ?? []));
  }

  private hasFiles(event: DragEvent): boolean {
    return !!event.dataTransfer?.types.includes('Files');
  }

  private addFiles(incoming: File[]): void {
    if (!incoming.length || !this.canEdit()) return;

    const { maxFileSize, accept } = this.cfg();
    const existing = this.items();
    const known = existing.flatMap((i) => (i.file ? [i.file] : []));
    const room = this.limit() - existing.length;
    const errors: string[] = [];
    const added: ImageItem[] = [];
    let skipped = 0;

    for (const file of incoming) {
      if (!matchesAccept(file, accept)) {
        errors.push(`${file.name}: format tidak didukung (izinkan: ${this.formatsLabel()}).`);
      } else if (file.size > maxFileSize) {
        errors.push(`${file.name}: melebihi batas ${formatFileSize(maxFileSize)}.`);
      } else if (known.some((f) => isSameFile(f, file))) {
        errors.push(`${file.name}: sudah ada.`);
      } else if (added.length >= room) {
        skipped++;
      } else {
        known.push(file);
        added.push(this.toItem(file));
      }
    }
    if (skipped) errors.push(`Maksimal ${this.limit()} gambar; ${skipped} file tidak ditambahkan.`);
    this.errors.set(errors);
    if (!added.length) return;

    const next = this.commit([...existing, ...added]);
    this.onAdd.emit(added.map((a) => next.find((n) => n.id === a.id) ?? a));
  }

  private toItem(file: File): ImageItem {
    const url = URL.createObjectURL(file);
    this.createdUrls.add(url);
    return {
      id: crypto.randomUUID(),
      name: file.name,
      url,
      file,
      size: file.size,
      mimeType: file.type,
      isPrimary: false,
      status: 'pending',
    };
  }

  protected remove(image: ImageItem): void {
    if (!this.canEdit()) return;
    this.errors.set([]);
    this.commit(removeImage(this.items(), image.id));
    this.onRemove.emit(image);
    if (this.createdUrls.delete(image.url)) URL.revokeObjectURL(image.url);
    if (this.previewOpen() && !this.items().length) this.previewOpen.set(false);
  }

  protected makePrimary(image: ImageItem): void {
    if (this.canSetPrimary()) this.commit(setPrimary(this.items(), image.id));
  }

  protected onReorderDrop(event: CdkDragDrop<ImageItem[]>): void {
    this.reorder(event.previousIndex, event.currentIndex);
  }

  protected reorder(from: number, to: number): void {
    if (!this.canSort() || from === to || to < 0 || to >= this.items().length) return;
    const next = [...this.items()];
    moveItemInArray(next, from, to);
    this.onReorder.emit(this.commit(next));
  }

  protected openPreview(index: number): void {
    if (!this.canPreview()) return;
    this.previewIndex.set(index);
    this.previewOpen.set(true);
    this.onPreview.emit(this.items()[index]);
  }

  private commit(next: ImageItem[]): ImageItem[] {
    const previousPrimary = this.items().find((i) => i.isPrimary);
    const normalized = normalizePrimary(next, this.cfg().primaryFollowsOrder);
    this.imagesChange.emit(normalized);
    const primary = normalized.find((i) => i.isPrimary);
    if (primary && primary.id !== previousPrimary?.id) this.onPrimaryChange.emit(primary);
    return normalized;
  }
}