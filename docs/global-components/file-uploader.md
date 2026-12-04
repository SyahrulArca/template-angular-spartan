# File uploader (`<app-file-uploader>`)

Uploader **satu file** untuk dokumen umum (bukan galeri gambar): dropzone, kartu nama + ukuran, ganti/hapus, validasi ekstensi dan opsional MIME.

**Multi-file** akan jadi komponen terpisah (belum ada di repo ini).

- Lokasi: `src/app/core/components/file-uploader/`
- Class: `FileUploader`
- Import: `import { FileUploader } from '../../core/components/file-uploader';`
- Default: `FILE_UPLOADER_DEFAULTS`
- Validasi: `file-uploader.utils.ts` (`validateFile`, `formatFileSize`, `getFileTypeLabel`, …)
- Wrapper form: [form-field.md](./form-field.md)

## Nilai `FormControl`

`File | null` — tidak mendukung URL string (beda dengan gambar).

## Error klien

Objek error berbentuk `{ message: string }` pada kunci:

| Kunci | Kapan |
| --- | --- |
| `fileType` | Ekstensi tidak di `allowedExtensions` atau MIME tidak lulus |
| `maxSize` | Ukuran > `maxSizeMb` |

Pesan default sudah menyertakan nama file dan detail; di `app-form-field` bisa di-override dengan `errorMessages` atau dibiarkan pakai `errors[key].message`.

## Default ekstensi

`DEFAULT_ALLOWED_EXTENSIONS` (jika `allowedExtensions` tidak di-override):

`.pdf`, `.doc`, `.docx`, `.xls`, `.xlsx`, `.ppt`, `.pptx`, `.csv`, `.txt`, `.zip`

MIME dicek otomatis untuk ekstensi di atas kecuali `allowedMimeTypes` diisi (maka hanya daftar itu yang lolos).

## API

| Nama | Jenis | Default | Keterangan |
| --- | --- | --- | --- |
| `control` | `FormControl<File \| null>` | — | Wajib |
| `allowedExtensions` | `string[]` | `DEFAULT_ALLOWED_EXTENSIONS` | Termasuk titik: `'.pdf'` |
| `allowedMimeTypes` | `string[]` | `[]` | Kosong = pakai peta MIME internal per ekstensi |
| `maxSizeMb` | `number` | `10` | Per file |
| `placeholderText` | `string` | `'Pilih atau tarik file ke sini'` | Teks dropzone |
| `disabled` | `boolean` | `false` | Atau `control.disabled` |
| `inputId` | `string` | `''` | `id` tombol dropzone (`<label for>`) |
| `ariaDescribedby` | `string \| null` | `null` | Dari wrapper |
| `showErrors` | `boolean` | `true` | **`false`** saat dipakai di `app-form-field` (error sekali di bawah field) |

Drag/drop beberapa file sekaligus → hanya **file pertama** yang diproses.

## Pemakaian langsung

```html
<app-file-uploader
  [control]="attachment"
  [allowedExtensions]="['.pdf', '.xlsx']"
  [maxSizeMb]="5"
/>
```

```typescript
protected readonly attachment = new FormControl<File | null>(null);
```

## Lewat `app-form-field`

```html
<app-form-field
  [control]="form.controls.attachment"
  type="file"
  label="Lampiran"
  hint="Satu file · maks. 10 MB."
  [errorMessages]="{ fileType: 'Format tidak didukung', maxSize: 'File terlalu besar' }"
  [fieldProps]="{
    allowedExtensions: ['.pdf', '.xlsx', '.xls'],
    maxSizeMb: 10,
    placeholderText: 'Unggah lampiran',
  }"
/>
```

Kunci `fieldProps` yang didukung form field: `allowedExtensions`, `allowedMimeTypes`, `maxSizeMb`, `placeholderText`.

## Ekspor utilitas (feature / komponen multi nanti)

```typescript
import {
  validateFile,
  formatFileSize,
  getFileTypeLabel,
  DEFAULT_ALLOWED_EXTENSIONS,
} from '../../core/components/file-uploader';
```

## Catatan

- Input file native disembunyikan; tidak pakai `formControl` pada `<input type="file">`.
- `ImportDataDialog` tetap sendiri untuk alur impor Excel ber-dialog; ini untuk field form inline.
- Contoh hidup: `features/dashboard/ui/form-file-demo/`
- Test: `file-uploader.spec.ts`