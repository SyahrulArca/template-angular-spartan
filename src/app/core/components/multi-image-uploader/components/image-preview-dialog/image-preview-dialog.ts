import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  afterNextRender,
  computed,
  effect,
  input,
  model,
  output,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight, lucideStar, lucideX } from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { ImageItem } from '../../multi-image-uploader.types';

@Component({
  selector: 'app-image-preview-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, HlmButtonImports],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight, lucideStar, lucideX })],
  templateUrl: './image-preview-dialog.html',
})
export class ImagePreviewDialog {
  readonly images = input.required<ImageItem[]>();
  readonly index = model.required<number>();
  readonly showPrimaryAction = input(true, { transform: booleanAttribute });
  readonly canDelete = input(true, { transform: booleanAttribute });

  readonly closed = output<void>();
  readonly setPrimary = output<ImageItem>();
  readonly remove = output<ImageItem>();

  private readonly dialog = viewChild<ElementRef<HTMLDialogElement>>('dialog');

  private readonly safeIndex = computed(() =>
    Math.max(0, Math.min(this.index(), Math.max(0, this.images().length - 1))),
  );
  protected readonly current = computed<ImageItem | undefined>(() => this.images()[this.safeIndex()]);
  protected readonly position = computed(() => this.safeIndex() + 1);

  constructor() {
    afterNextRender(() => this.dialog()?.nativeElement.showModal());
    effect(() => {
      if (!this.images().length) this.dialog()?.nativeElement.close();
    });
  }

  protected step(delta: -1 | 1): void {
    const next = this.safeIndex() + delta;
    if (next >= 0 && next < this.images().length) this.index.set(next);
  }

  protected close(): void {
    this.dialog()?.nativeElement.close();
  }

  protected onDialogClick(event: MouseEvent): void {
    if (event.target === this.dialog()?.nativeElement) this.close();
  }
}