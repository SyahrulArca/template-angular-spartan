import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DisplayField } from './display-field';
import type { DisplayFieldOrientation, DisplayFieldType } from './display-field.types';

@Component({
  imports: [DisplayField],
  template: `
    <app-display-field
      [label]="label()"
      [withLabel]="withLabel()"
      [type]="type()"
      [orientation]="orientation()"
      [emptyText]="emptyText()"
      [copyable]="copyable()"
      [maxLength]="maxLength()"
      [value]="numberValue()"
      [withDecimal]="withDecimal()"
    >
      {{ value() }}
      @if (showImage()) {
        <img alt="" />
      }
    </app-display-field>
  `,
})
class Host {
  readonly label = signal('Nama');
  readonly withLabel = signal(true);
  readonly type = signal<DisplayFieldType>('text');
  readonly orientation = signal<DisplayFieldOrientation>('vertical');
  readonly emptyText = signal('-');
  readonly copyable = signal(false);
  readonly maxLength = signal<number | undefined>(undefined);
  readonly value = signal<string | null>('Budi Santoso');
  readonly numberValue = signal<number | null | undefined>(undefined);
  readonly withDecimal = signal(false);
  readonly showImage = signal(false);
}

describe('DisplayField', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  const query = (slot: string): HTMLElement | null =>
    fixture.nativeElement.querySelector(`[data-slot="${slot}"]`);

  // Atribut sendiri, karena directive helm bisa menimpa `data-slot`.
  const copyButton = (): HTMLButtonElement | null =>
    fixture.nativeElement.querySelector('[data-copy]');

  const badge = (): HTMLElement | null => fixture.nativeElement.querySelector('[data-badge]');

  /** MutationObserver berjalan asinkron: tunggu, lalu render ulang. */
  async function settle(): Promise<void> {
    await fixture.whenStable();
    await new Promise((resolve) => setTimeout(resolve));
    await fixture.whenStable();
  }

  function stubClipboard(writeText: (text: string) => Promise<void>): void {
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
  }

  beforeEach(async () => {
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.autoDetectChanges();
    await settle();
  });

  it('menampilkan label dan konten slot', () => {
    expect(query('label')?.textContent?.trim()).toBe('Nama');
    expect(query('label')?.classList.contains('text-xs')).toBe(true);
    expect(query('content')?.textContent?.trim()).toBe('Budi Santoso');
    expect(query('content')?.classList.contains('text-base')).toBe(true);
    expect(query('empty')).toBeNull();
  });

  it('menyembunyikan label saat withLabel false', async () => {
    host.withLabel.set(false);
    await settle();
    expect(query('label')).toBeNull();
    expect(query('content')?.textContent?.trim()).toBe('Budi Santoso');
    expect(fixture.nativeElement.querySelector('[role="group"]')).toBeNull();
  });

  it('menampilkan emptyText saat slot kosong, lalu hilang saat nilai datang', async () => {
    host.value.set(null);
    await settle();
    expect(query('empty')?.textContent?.trim()).toBe('-');
    expect(query('content')?.classList.contains('hidden')).toBe(true);

    host.emptyText.set('Belum diisi');
    await settle();
    expect(query('empty')?.textContent?.trim()).toBe('Belum diisi');

    host.value.set('Ani');
    await settle();
    expect(query('empty')).toBeNull();
    expect(query('content')?.textContent?.trim()).toBe('Ani');
  });

  it('menganggap spasi saja sebagai kosong', async () => {
    host.value.set('   ');
    await settle();
    expect(query('empty')).not.toBeNull();
  });

  it('menganggap angka 0 sebagai isi', async () => {
    host.type.set('number');
    host.numberValue.set(0);
    await settle();
    expect(query('empty')).toBeNull();
    expect(query('content')?.textContent).toContain('0');
  });

  it('hanya type custom yang menganggap media tanpa teks sebagai isi', async () => {
    host.value.set(null);
    host.showImage.set(true);
    await settle();
    expect(query('empty')).not.toBeNull();

    host.type.set('custom');
    await settle();
    expect(query('empty')).toBeNull();
  });

  it('memberi gaya per type tanpa menghilangkan konten saat type berubah', async () => {
    const expected: [DisplayFieldType, string][] = [
      ['number', 'tabular-nums'],
      ['currency', 'tabular-nums'],
      ['date', 'text-base'],
      ['dateRange', 'text-base'],
    ];

    for (const [type, className] of expected) {
      host.type.set(type);
      if (type === 'number') {
        host.numberValue.set(1500);
      }
      if (type === 'currency') {
        host.numberValue.set(1500);
      }
      await settle();
      expect(query('content')?.classList.contains(className)).toBe(true);
      if (type === 'number' || type === 'currency') {
        expect(query('content')?.textContent).toMatch(/1/);
      } else {
        expect(query('content')?.textContent?.trim()).toBe('Budi Santoso');
      }
    }

    host.type.set('custom');
    await settle();
    expect(query('content')?.classList.contains('text-base')).toBe(false);
  });

  it('merender hlmBadge hanya untuk type badge', async () => {
    expect(badge()).toBeNull();

    host.type.set('badge');
    await settle();
    expect(badge()?.textContent?.trim()).toBe('Budi Santoso');

    host.value.set(null);
    await settle();
    expect(query('content')?.classList.contains('hidden')).toBe(true);
    expect(query('empty')).not.toBeNull();
  });

  it('mengatur arah sesuai orientation', async () => {
    const group = (): HTMLElement => fixture.nativeElement.querySelector('[role="group"]');
    expect(group().classList.contains('flex-col')).toBe(true);

    host.orientation.set('horizontal');
    await settle();
    expect(group().classList.contains('flex-row')).toBe(true);
    expect(group().classList.contains('flex-col')).toBe(false);
  });

  it('memotong teks yang melebihi maxLength dan mengisi title', async () => {
    host.maxLength.set(4);
    await settle();
    expect(query('truncated')?.textContent?.trim()).toBe('Budi...');
    expect(query('value')?.getAttribute('title')).toBe('Budi Santoso');
    expect(query('content')?.classList.contains('sr-only')).toBe(true);

    host.value.set('Ani');
    await settle();
    expect(query('truncated')).toBeNull();
    expect(query('content')?.classList.contains('truncate')).toBe(true);
  });

  it('tidak memotong jika panjang teks sama dengan maxLength', async () => {
    host.maxLength.set('Budi Santoso'.length);
    await settle();
    expect(query('truncated')).toBeNull();
  });

  it('menyalin teks penuh dan menampilkan feedback', async () => {
    const written: string[] = [];
    stubClipboard(async (text) => {
      written.push(text);
    });
    host.copyable.set(true);
    host.maxLength.set(4);
    await settle();

    copyButton()?.click();
    await settle();

    expect(written).toEqual(['Budi Santoso']);
    expect(query('copy-status')?.textContent?.trim()).toBe('Tersalin');
  });

  it('menampilkan pesan jika clipboard menolak', async () => {
    stubClipboard(() => Promise.reject(new Error('denied')));
    host.copyable.set(true);
    await settle();

    copyButton()?.click();
    await settle();

    expect(query('copy-status')?.textContent?.trim()).toBe('Gagal menyalin');
  });

  it('menyembunyikan tombol salin saat kosong', async () => {
    host.copyable.set(true);
    host.value.set('');
    await settle();
    expect(copyButton()).toBeNull();
  });

  it('memformat currency lewat app-number-format (IDR)', async () => {
    host.type.set('currency');
    host.numberValue.set(1_500_000);
    await settle();
    expect(query('empty')).toBeNull();
    expect(query('content')?.textContent).toContain('Rp');
    expect(query('content')?.textContent).toMatch(/1/);
  });
});
