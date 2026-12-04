import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  lucideAlertCircle,
  lucideChevronLeft,
  lucideChevronRight,
  lucideLoader2,
  lucideStar,
  lucideTrash2,
} from '@ng-icons/lucide';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { ImageItem } from '../../multi-image-uploader.types';

@Component({
  selector: 'app-image-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgIcon, HlmButtonImports],
  providers: [
    provideIcons({
      lucideAlertCircle,
      lucideChevronLeft,
      lucideChevronRight,
      lucideLoader2,
      lucideStar,
      lucideTrash2,
    }),
  ],
  templateUrl: './image-card.html',
  host: { class: 'block' },
})
export class ImageCard {
  readonly image = input.required<ImageItem>();
  readonly index = input.required<number>();
  readonly count = input.required<number>();
  readonly canPreview = input(true, { transform: booleanAttribute });
  readonly canRemove = input(true, { transform: booleanAttribute });
  readonly canSort = input(true, { transform: booleanAttribute });
  readonly canSetPrimary = input(true, { transform: booleanAttribute });

  readonly preview = output<void>();
  readonly remove = output<void>();
  readonly makePrimary = output<void>();
  readonly move = output<-1 | 1>();

  protected readonly reveal =
    'opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(hover:none)]:opacity-100';

  protected readonly alt = computed(() => `Gambar ${this.index() + 1}: ${this.image().name}`);
  protected readonly hasActions = computed(
    () => this.canRemove() || this.canSort() || this.canSetPrimary(),
  );
}