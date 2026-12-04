# Display field (`<app-display-field>`)

Satu label dan satu nilai **read-only** untuk halaman detail; pasangan dari [`app-form-field`](./form-field.md). Data dari feature; komponen ini UI + a11y. `type="number"` dan `type="currency"` memakai [`app-number-format`](./number-format.md) (format global + IDR).

- Lokasi: `src/app/core/components/display-field/`
- Class: `DisplayField`
- Import: `import { DisplayField } from '../../core/components/display-field';`
- Tipe: `display-field.types.ts` → `DisplayFieldType`, `DisplayFieldOrientation`

## API

| Nama | Jenis | Default | Keterangan |
| --- | --- | --- | --- |
| `label` | `string` | `''` | Label `text-xs` (12px). Kosong = label tidak dirender |
| `type` | `DisplayFieldType` | `'text'` | Lihat tabel tipe di bawah |
| `orientation` | `DisplayFieldOrientation` | `'vertical'` | `'vertical'` atau `'horizontal'` |
| `emptyText` | `string` | `'-'` | Tampil jika kosong (slot atau `value` angka) |
| `copyable` | `boolean` | `false` | Tombol salin di dekat nilai |
| `maxLength` | `number \| undefined` | `undefined` | Batas karakter sebelum dipotong dengan `...` (slot teks) |
| `value` | `number \| null \| undefined` | `undefined` | Wajib dipakai untuk `type="number"` dan `type="currency"` |
| `withDecimal` | `boolean` | `false` | Desimal untuk `number` / `currency`; diteruskan ke `app-number-format` |

Untuk `text`, `date`, `dateRange`, `badge`, dan `custom`: nilai lewat slot default (`<ng-content>`), seperti sebelumnya.

## Tipe field

| `type` | Sumber nilai | Gaya / renderer |
| --- | --- | --- |
| `text` | Slot | `text-base` |
| `number` | Input `value` | [`app-number-format`](./number-format.md), `tabular-nums` |
| `currency` | Input `value` | `app-number-format` dengan `prefix="Rp "` (IDR) |
| `date` | Slot (teks terformat) | `text-base` |
| `dateRange` | Slot (teks terformat) | `text-base` |
| `badge` | Slot | `hlmBadge` `variant="secondary"` |
| `custom` | Slot (elemen bebas) | Tanpa gaya bawaan |

Tanggal diformat di feature (`DateUtil.formatDate`, `@if`, dll.).

## Spartan UI

| Bagian | Dipakai |
| --- | --- |
| `type="badge"` | `hlmBadge` dari `@spartan-ng/helm/badge` |
| Tombol salin | `hlmBtn` `variant="ghost"` `size="icon-xs"` |
| Ikon | `ng-icon` `lucideCopy` / `lucideCheck` |

## Perilaku

### Kosong

- **Slot:** teks slot kosong setelah trim → `emptyText`. Angka `0` di slot dianggap isi.
- **`number` / `currency`:** `value` `null`, `undefined`, atau `NaN` → `emptyText`. Angka `0` dianggap isi.
- **`custom`:** media (`img`, `svg`, …) atau `[data-display-content]` tanpa teks dianggap isi.

### Salin

- Menyalin teks yang dirender (termasuk format `Rp …` dari number format global).
- Tombol disembunyikan jika tidak ada teks.

## Contoh

### Teks

```html
<app-display-field label="Email" [copyable]="true">
  {{ user().email }}
</app-display-field>
```

### Number dan currency (IDR)

```html
<app-display-field type="number" label="Jumlah item" [value]="invoice().itemCount" />
<app-display-field
  type="currency"
  label="Total"
  orientation="horizontal"
  [value]="invoice().total"
/>
```

Format ribuan/desimal mengikuti pengaturan global ([app-setting.md](./app-setting.md)).

### Date

```html
<app-display-field type="date" label="Jatuh tempo">
  @if (invoice().due; as due) {
    {{ formatDate(due) }}
  }
</app-display-field>
```

## Demo

| Demo | Path |
| --- | --- |
| Hasil form (teks) | `features/belajar/belajar-form/` |

## Catatan teknis

- Standalone, `OnPush`, signal inputs.
- Slot dipantau `MutationObserver` untuk fallback kosong, salin, dan `maxLength`.
- Import pemakai: cukup `DisplayField` (Spartan + `NumberFormat` sudah di dalam).
- Test: `display-field.spec.ts`.