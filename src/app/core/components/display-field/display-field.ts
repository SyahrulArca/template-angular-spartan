import { NgTemplateOutlet } from '@angular/common';
import { BooleanInput } from '@angular/cdk/coercion';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck, lucideCopy } from '@ng-icons/lucide';
import { HlmBadgeImports } from '@spartan-ng/helm/badge';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { NumberFormat } from '../formatter/number-format/number-format';
import type { DisplayFieldOrientation, DisplayFieldType } from './display-field.types';

interface SlotState {
  text: string;
  hasMedia: boolean;
}

type CopyStatus = 'idle' | 'copied' | 'failed';

/** Elemen tanpa teks yang tetap dianggap sebagai isi pada `type="custom"`. */
const MEDIA_SELECTOR = 'img, picture, svg, canvas, video, [data-display-content]';
const COPY_FEEDBACK_MS = 1500;

let nextId = 0;

@Component({
  selector: 'app-display-field',
  imports: [NgTemplateOutlet, NgIcon, HlmBadgeImports, HlmButtonImports, NumberFormat],
  providers: [provideIcons({ lucideCheck, lucideCopy })],
  templateUrl: './display-field.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0' },
})
export class DisplayField {
  readonly label = input('');
  readonly withLabel = input<boolean, BooleanInput>(true, { transform: booleanAttribute });
  readonly type = input<DisplayFieldType>('text');
  readonly orientation = input<DisplayFieldOrientation>('vertical');
  readonly emptyText = input('-');
  readonly copyable = input(false);
  readonly maxLength = input<number | undefined>(undefined);
  /** Dipakai untuk `type="number"` dan `type="currency"`; mengikuti format global lewat `app-number-format`. */
  readonly value = input<number | null | undefined>(undefined);
  readonly withDecimal = input(false);

  protected readonly labelId = `app-display-field-${nextId++}`;

  private readonly content = viewChild.required<ElementRef<HTMLElement>>('content');

  /** `null` sebelum DOM terbaca (termasuk saat SSR), supaya `emptyText` tidak berkedip. */
  private readonly slot = signal<SlotState | null>(null, {
    equal: (a, b) => a?.text === b?.text && a?.hasMedia === b?.hasMedia,
  });

  protected readonly copyStatus = signal<CopyStatus>('idle');

  protected readonly text = computed(() => this.slot()?.text ?? '');

  protected readonly isEmpty = computed(() => {
    const type = this.type();
    if (type === 'number' || type === 'currency') {
      const amount = this.value();
      return amount === null || amount === undefined || Number.isNaN(amount);
    }

    const slot = this.slot();
    if (!slot || slot.text) {
      return false;
    }
    return !(type === 'custom' && slot.hasMedia);
  });

  private readonly limit = computed(() => {
    const max = this.maxLength();
    return max !== undefined && max > 0 ? Math.floor(max) : null;
  });

  /** Teks terpotong, atau `null` jika konten slot ditampilkan apa adanya. */
  protected readonly truncatedText = computed(() => {
    const limit = this.limit();
    if (limit === null) {
      return null;
    }
    // Array.from agar emoji / surrogate pair tidak terbelah.
    const chars = Array.from(this.text());
    return chars.length > limit ? `${chars.slice(0, limit).join('').trimEnd()}...` : null;
  });

  /** Diisi selama `maxLength` aktif, karena teks juga bisa terpotong oleh lebar container. */
  protected readonly tooltip = computed(() =>
    this.limit() !== null && this.text() ? this.text() : null,
  );

  protected readonly showLabel = computed(() => this.withLabel() && !!this.label());

  protected readonly valueClass = computed(() => {
    switch (this.type()) {
      // `badge`: gayanya dari `hlmBadge` di template.
      case 'badge':
      case 'custom':
        return '';
      case 'number':
      case 'currency':
        return 'text-base tabular-nums break-words';
      default:
        return 'text-base break-words';
    }
  });

  /**
   * `hidden` / `sr-only` menggantikan gaya nilai, bukan ditumpuk: utility display
   * seperti `inline-block` bisa menimpa `hidden`.
   */
  protected readonly contentClass = computed(() => {
    if (this.isEmpty()) {
      return 'hidden';
    }
    if (this.truncatedText() !== null) {
      return 'sr-only';
    }
    return this.limit() === null ? this.valueClass() : `${this.valueClass()} truncate`;
  });

  private copyTimer: ReturnType<typeof setTimeout> | undefined;
  private destroyed = false;

  constructor() {
    const destroyRef = inject(DestroyRef);
    let observer: MutationObserver | undefined;

    // Konten slot milik parent: perubahannya tidak memicu change detection
    // komponen ini, jadi DOM-nya diamati langsung.
    afterNextRender(() => {
      const element = this.content().nativeElement;
      observer = new MutationObserver(() => this.readSlot(element));
      observer.observe(element, { childList: true, subtree: true, characterData: true });
      this.readSlot(element);
    });

    destroyRef.onDestroy(() => {
      this.destroyed = true;
      observer?.disconnect();
      clearTimeout(this.copyTimer);
    });
  }

  protected async copy(): Promise<void> {
    let status: CopyStatus = 'copied';
    try {
      // `navigator.clipboard` tidak tersedia di konteks non-HTTPS.
      await navigator.clipboard.writeText(this.text());
    } catch {
      status = 'failed';
    }

    if (this.destroyed) {
      return;
    }
    this.copyStatus.set(status);
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copyStatus.set('idle'), COPY_FEEDBACK_MS);
  }

  private readSlot(element: HTMLElement): void {
    this.slot.set({
      text: (element.textContent ?? '').replace(/\s+/g, ' ').trim(),
      hasMedia: element.querySelector(MEDIA_SELECTOR) !== null,
    });
  }
}
