# Form field (`<app-form-field>`)

Satu label, satu kontrol, hint, dan error untuk **satu** `FormControl`. `FormGroup` dan validasi submit tetap di feature; komponen ini hanya UI + a11y.

- Lokasi: `src/app/core/components/form-field/`
- Class: `FormField`
- Import: `import { FormField } from '../../core/components/form-field';`
- Tipe: `form-field.types.ts` → `FormFieldType`, `FormFieldOption`, `FormFieldInformationContent`
- Panduan gabungan form + upload: [form-upload-guide.md](./form-upload-guide.md)

## API

| Nama | Jenis | Default | Keterangan |
| --- | --- | --- | --- |
| `control` | `input.required<FormControl>` | — | Kontrol reactive form (tiped di feature) |
| `type` | `FormFieldType` | `'text'` | Lihat tabel tipe di bawah |
| `label` | `string` | `''` | Label (`hlmLabel`); `for` mengarah ke kontrol / tombol uploader |
| `isRequired` | `boolean` | `false` | Tanda `*` dan `aria-required` |
| `placeholder` | `string` | `''` | Input/textarea/`numberInput`; teks trigger `select` saat kosong; teks tombol date picker saat kosong; di-forward ke uploader sebagai `placeholderText` |
| `hint` | `string` | `''` | Teks bawah field jika tidak ada error |
| `withInformation` | `boolean` | `false` | Ikon `circle-question-mark` (Lucide) di label; tooltip Spartan saat hover/fokus |
| `informationContent` | `FormFieldInformationContent` | — | Isi tooltip: `string`, `TemplateRef`, atau `Type` komponen. Ikon hanya tampil jika `withInformation` dan konten tidak kosong (`string` setelah `trim`) |
| `errorMessages` | `Record<string, string>` | `{}` | Map kunci error → pesan tampilan |
| `options` | `FormFieldOption[]` | `[]` | `type="select"` saja |
| `fieldProps` | `Record<string, unknown>` | `{}` | Props tambahan per tipe (lihat bawah) |
| `inputId` | `string` | `''` | `id` eksplisit; disarankan untuk `type="custom"` |

`type="custom"`: slot default (`<ng-content>`) — kontrol sendiri; tetap pakai `control` yang sama di parent.

## Tipe field

| `type` | Kontrol dibalik (di feature) | Renderer | Dokumen detail |
| --- | --- | --- | --- |
| `text`, `password`, `email`, `number` | `FormControl<string>` (biasanya `nonNullable`) | `<input hlmInput>` | HTML native; bukan formatter |
| `numberInput` | `FormControl<number \| null>` | [`app-number-input`](./number-input.md) | Auto-format ribuan/desimal global |
| `textarea` | `FormControl<string>` | `<textarea hlmTextarea>` | `fieldProps.rows` |
| `select` | `FormControl` bernilai `option.value` | `hlm-select` + `options` | opsi statis; `''` / `null` menampilkan `placeholder` |
| `file` | `FormControl<File \| null>` | [`app-file-uploader`](./file-uploader.md) | satu file dokumen |
| `avatar` | `FormControl<File \| string \| null>` | [`app-single-image`](./single-image.md) `variant="avatar"` | gambar profil |
| `image` | `FormControl<File \| string \| null>` | [`app-single-image`](./single-image.md) `variant="regular"` | gambar dengan preview |
| `asyncCombobox` | `FormControl<T \| null>` | [`app-async-combobox`](./async-combobox.md) tanpa label builtin | `fieldProps` wajib berisi callback |
| `date` | `FormControl<Date \| null>` | `hlm-date-picker` | tutup setelah pilih; format `id-ID` |
| `dateRange` | `FormControl<[Date, Date] \| null>` | `hlm-date-range-picker` | tutup setelah tanggal akhir; bukan `{ start, end }` |
| `custom` | Sesuai kebutuhan | Konten slot | — |

**Pemisahan upload**

- Dokumen satu file di form field → `type="file"` → [file-uploader.md](./file-uploader.md).
- Gambar + preview → `type="image"` / `type="avatar"` → [single-image.md](./single-image.md).
- **Multi-file lampiran** (panel daftar) → [attachment-uploader.md](./attachment-uploader.md), **bukan** lewat `app-form-field`.

## `fieldProps` per tipe

### `numberInput` → `NumberInput`

| Kunci | Default | Keterangan |
| --- | --- | --- |
| `decimal` | `0` | Digit desimal |
| `allowNegative` | `true` | Set `false` untuk nominal ≥ 0 |
| `min` / `max` | — | Clamp nilai |
| `format` | format global | `us-format`, `uk-format`, … |
| `prefix` / `suffix` | `''` | Addon visual |

```html
<app-form-field
  type="numberInput"
  label="Grand total"
  placeholder="Masukkan nominal"
  [control]="form.controls.grandTotal"
  [fieldProps]="{ decimal: 0, allowNegative: false, min: 0 }"
/>
```

### Input biasa (`text`, `email`, `number`, …)

| Kunci | Contoh | Dipakai sebagai |
| --- | --- | --- |
| `autocomplete` | `'email'` | `autocomplete` |
| `min`, `max`, `step` | number | atribut HTML number |

### `select`

Opsi statis lewat `options` (`{ label, value }`). Nilai control sama dengan `option.value`. Bukan combobox: daftar tidak dicari ke server. Untuk opsi dari API, pakai `asyncCombobox`.

```html
<app-form-field
  [control]="form.controls.purchaseType"
  type="select"
  label="Jenis pembelian"
  [isRequired]="true"
  placeholder="Pilih jenis"
  [options]="purchaseTypes"
  [errorMessages]="{ required: 'Jenis wajib dipilih' }"
/>
```

### `textarea`

| Kunci | Default | Keterangan |
| --- | --- | --- |
| `rows` | — | `rows` textarea |

### `file` → `FileUploader`

| Kunci | Default | Keterangan |
| --- | --- | --- |
| `allowedExtensions` | daftar di `FILE_UPLOADER_DEFAULTS` | Lihat [file-uploader.md](./file-uploader.md) |
| `allowedMimeTypes` | `[]` | Jika diisi, MIME wajib cocok |
| `maxSizeMb` | `10` | Per file |
| `placeholderText` | dari `placeholder` atau default uploader | Teks dropzone |

### `avatar` / `image` → `SingleImage`

| Kunci | Default | Keterangan |
| --- | --- | --- |
| `accept` | `image/png,image/jpeg,image/webp` | Atribut `accept` |
| `maxSizeMb` | `2` | Batas ukuran |
| `placeholderText` | dari `placeholder` atau default | Dropzone / a11y |

### `asyncCombobox` → `AsyncCombobox`

Label dan `*` dari `app-form-field`; combobox **tanpa** `label` / `isRequired` sendiri. `placeholder` form field → placeholder combobox (default `Search...`).

| Kunci | Wajib | Default | Keterangan |
| --- | --- | --- | --- |
| `loadOptions` | ya | — | Lihat [async-combobox.md](./async-combobox.md) |
| `getOptionLabel` | ya | — | |
| `getOptionValue` | ya | — | |
| `debounceMs` | | `300` | |
| `minSearchLength` | | `0` | |
| `clearable` | | `true` | |
| `emptyText` | | `'No results found'` | |
| `loadingText` | | `'Loading...'` | |
| `errorText` | | `'Unable to load options'` | |

A11y: hint/error form field di-forward ke input combobox (`aria-describedby`, `aria-invalid`, `aria-required`). Jika tiga callback wajib belum ada di `fieldProps`, tampil pesan konfigurasi (bukan field kosong).

### `date` / `dateRange` → date picker Spartan

Nilai form adalah `Date` (atau pasangan `[awal, akhir]`), bukan string. Filter tabel [`app-date-range-filter`](./date-range-filter.md) memakai bentuk lain (`{ start, end }` plus preset) dan bukan tipe field ini.

Tombol memanjang selebar field. `placeholder` jadi teks saat belum ada nilai (`Pilih tanggal` / `Pilih rentang tanggal` jika kosong). `label for` mengarah ke tombol itu. Kalender memakai Helm date-picker (style Nova, `rounded-lg`).

| Kunci | Default | Keterangan |
| --- | --- | --- |
| `min`, `max` | — | `Date`. Batas hari yang bisa dipilih |
| `captionLayout` | `'label'` | `'label'`, `'dropdown'`, `'dropdown-months'`, `'dropdown-years'` |
| `autoCloseOnSelect` | `true` | `type="date"` saja. `false` membiarkan popover terbuka |
| `autoCloseOnEndSelection` | `true` | `type="dateRange"` saja |
| `formatDate` | `DateUtil.formatDate` (`id-ID`, contoh `28 Juli 2026`) | `(date: Date) => string` |
| `formatDates` | `awal - akhir` dengan format yang sama | `(dates: [Date \| null, Date \| null]) => string` |

Rentang baru masuk ke control setelah tanggal akhir terpilih. `Validators.required` menolak `null`.

```html
<app-form-field
  [control]="form.controls.due"
  type="date"
  label="Jatuh tempo"
  [isRequired]="true"
  [fieldProps]="{ min: today }"
  [errorMessages]="{ required: 'Tanggal wajib' }"
/>
<app-form-field
  [control]="form.controls.period"
  type="dateRange"
  label="Periode"
  hint="Awal sampai akhir"
/>
```

Contoh async combobox:

```html
<app-form-field
  [control]="form.controls.assignee"
  type="asyncCombobox"
  label="Assignee"
  [isRequired]="true"
  placeholder="Cari nama..."
  [fieldProps]="{
    loadOptions: loadUsers,
    getOptionLabel: userLabel,
    getOptionValue: userId,
    minSearchLength: 2,
  }"
  [errorMessages]="{ required: 'Wajib pilih user' }"
/>
```

## Informasi pada label (`withInformation`)

Ikon bantuan muncul **setelah** tanda `*` (`isRequired`), sejajar dengan teks label. Tooltip memakai `hlmTooltip` / `BrnTooltip` (Spartan): string langsung ke tooltip; `TemplateRef` atau komponen (`Type`) di-render di konten tooltip (`ngTemplateOutlet` / `ngComponentOutlet` internal).

Tidak mengubah `control`, validasi, `hint`, atau `errorMessages`. Tombol ikon `type="button"` supaya tidak memicu submit atau fokus ke input lewat label (`preventDefault` / `stopPropagation` pada klik).

### Teks

```html
<app-form-field
  [control]="form.controls.grandTotal"
  type="numberInput"
  label="Grand total"
  [isRequired]="true"
  [withInformation]="true"
  informationContent="Nilai sudah termasuk PPN jika jenis pembelian kena pajak."
  [fieldProps]="{ decimal: 0, allowNegative: false, min: 0 }"
/>
```

### Komponen

```typescript
@Component({
  selector: 'app-purchase-total-info',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="max-w-xs text-xs">Grand total = subtotal + pajak − diskon.</p>
  `,
})
export class PurchaseTotalInfo {}
```

```html
<app-form-field
  [control]="form.controls.grandTotal"
  label="Grand total"
  [withInformation]="true"
  [informationContent]="PurchaseTotalInfo"
/>
```

### `TemplateRef`

```html
<ng-template #totalInfo>
  <ul class="max-w-xs list-disc ps-4 text-xs">
    <li>Isi angka tanpa titik/koma; formatter otomatis.</li>
  </ul>
</ng-template>

<app-form-field
  [control]="form.controls.grandTotal"
  label="Grand total"
  [withInformation]="true"
  [informationContent]="totalInfo"
/>
```

## Pesan error

Error tampil jika kontrol `invalid` dan (`touched` atau `dirty`).

Urutan teks error:

1. `errorMessages[kunciError]`
2. `control.errors[kunciError].message` (uploaders mengisi ini)
3. `'Input tidak valid'`

### Kunci umum

| Sumber | Kunci | Contoh `errorMessages` |
| --- | --- | --- |
| Angular `Validators` | `required`, `email`, `maxlength`, … | `{ required: 'Wajib diisi' }` |
| `SingleImage` | `invalidType`, `maxSize` | `{ maxSize: 'Maks. 2 MB' }` |
| `FileUploader` | `fileType`, `maxSize` | Opsional; pesan detail sudah di `errors.*.message` |

Validasi submit (`markAllAsTouched()`, cek `form.invalid`) tetap di method `submit()` feature.

## Contoh

### Teks + validators

```html
<app-form-field
  [control]="form.controls.email"
  type="email"
  label="Email"
  [isRequired]="true"
  placeholder="nama@email.com"
  [errorMessages]="{ required: 'Email wajib', email: 'Format tidak valid' }"
/>
```

### Unggah dalam `FormShellSingle`

Lihat [form-shell-single.md](./form-shell-single.md) dan contoh hidup `features/dashboard/ui/invoice-quick-form/`.

```html
<form
  appFormShellSingle
  title="Draft"
  [formGroup]="form"
  (ngSubmit)="submit()"
>
  <app-form-field
    [control]="form.controls.attachment"
    type="file"
    label="Lampiran"
    [fieldProps]="{ allowedExtensions: ['.pdf'], maxSizeMb: 5 }"
  />
  <app-form-field
    [control]="form.controls.photo"
    type="avatar"
    label="Foto"
    [errorMessages]="{ invalidType: 'Hanya gambar', maxSize: 'Maks. 2 MB' }"
  />
</form>
```

### Async combobox

Preferensi: `type="asyncCombobox"` + `fieldProps` (lihat tabel di atas).

Alternatif: combobox standalone dengan `label` sendiri, atau `type="custom"` + slot — lihat [async-combobox.md](./async-combobox.md).

## Demo (Dashboard / AppShell)

| Demo | Path |
| --- | --- |
| Teks + shell | `features/dashboard/ui/invoice-quick-form/` |
| Select statis | `features/belajar/belajar-form/form/purchase-form/` |
| Gambar | `features/dashboard/ui/form-image-demo/` |
| File tunggal | `features/dashboard/ui/form-file-demo/` |

## Catatan teknis

- Standalone, `OnPush`, bridge `control.events` → signal agar error ikut ter-update.
- Import pemakai: `ReactiveFormsModule` + `FormField` (Spartan sudah di dalam komponen).
- Informasi label: `@ng-icons/lucide` → `lucideCircleQuestionMark`, `HlmTooltipImports`, tooltip default posisi `top`.
- Test: `form-field.spec.ts` (ikon, urutan setelah `*`, konten teks/komponen/template).