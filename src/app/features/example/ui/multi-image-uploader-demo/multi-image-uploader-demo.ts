import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import {
  ImageItem,
  MultiImageUploader,
  type MultiImageUploaderConfig,
} from '../../../../core/components/multi-image-uploader';

const SEED: ImageItem[] = [
  {
    id: 'seed-front',
    name: 'produk-depan.jpg',
    url: 'https://picsum.photos/seed/Spartan-front/480/480',
    isPrimary: true,
    status: 'uploaded',
  },
  {
    id: 'seed-side',
    name: 'produk-samping.jpg',
    url: 'https://picsum.photos/seed/Spartan-side/480/480',
    status: 'uploaded',
  },
];

@Component({
  selector: 'app-multi-image-uploader-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MultiImageUploader],
  template: `
    <app-multi-image-uploader
      [images]="images()"
      [config]="config"
      (imagesChange)="images.set($event)"
      (onAdd)="simulateUpload($event)"
      (onRemove)="onRemove($event)"
      (onPrimaryChange)="primaryId.set($event.id)"
    />
    <p class="text-muted-foreground mt-3 text-xs">
      {{ images().length }} gambar · utama:
      <code class="text-foreground">{{ primaryId() ?? '—' }}</code>
    </p>
  `,
})
export class MultiImageUploaderDemo {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly config: MultiImageUploaderConfig = {
    maxFiles: 6,
    maxFileSize: 5 * 1024 * 1024,
    sortable: true,
    showPreview: true,
    showPrimaryAction: true,
  };

  protected readonly images = signal<ImageItem[]>(SEED);
  protected readonly primaryId = signal(SEED.find((i) => i.isPrimary)?.id ?? null);

  protected simulateUpload(added: ImageItem[]): void {
    for (const item of added) {
      this.patch(item.id, { status: 'uploading', progress: 0 });
      let progress = 0;
      const tick = setInterval(() => {
        progress += 25;
        if (progress >= 100) {
          clearInterval(tick);
          this.patch(item.id, { status: 'uploaded', progress: 100 });
        } else {
          this.patch(item.id, { progress });
        }
      }, 200);
      this.destroyRef.onDestroy(() => clearInterval(tick));
    }
  }

  protected onRemove(removed: ImageItem): void {
    if (!removed.file) {
      // shortcut: simulasi hapus server; ganti dengan API delete di feature.
    }
  }

  private patch(id: string, changes: Partial<ImageItem>): void {
    this.images.update((list) => list.map((i) => (i.id === id ? { ...i, ...changes } : i)));
  }
}
