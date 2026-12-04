# Image util (`ImageUtil`)

Helper statis untuk baca gambar, ukuran, kompresi, Base64, dan placeholder inisial. Milik **shared kernel** di `core/utils/`, bukan komponen UI.

- Lokasi: `src/app/core/utils/image.util.ts`
- Import: `import { ImageUtil } from '../../core/utils/image.util';`
- Terkait UI upload: [single-image.md](./single-image.md) (validasi/preview ada di komponen; `ImageUtil` dipanggil manual di feature saat submit)

## Ringkasan metode

| Metode | Input | Output | Kapan dipakai |
| --- | --- | --- | --- |
| `fileToBase64` | `File` (image/*) | `Promise<string>` data URL | Preview / pipeline canvas |
| `getDimensions` | `File \| string` | `Promise<{ width, height }>` | Cek rasio sebelum crop/upload |
| `compressAndResize` | `File` + opsi | `Promise<Blob>` | Kecilkan sebelum `FormData` |
| `base64ToBlob` | string base64 | `Blob` | Konversi tengah |
| `blobToFile` | `Blob`, nama file | `File` | Siap append ke `FormData` |
| `validateImage` | `File` + opsi | `{ isValid, errorMessage }` | Validasi di luar komponen (mis. setelah pick manual) |
| `generateAvatarPlaceholder` | nama, ukuran, warna | data URL PNG | Fallback avatar tanpa asset |

Semua metode **static** pada class `ImageUtil` (tidak perlu DI).

## `fileToBase64`

Menolak non-gambar (`file.type` harus `image/...`).

```typescript
const dataUrl = await ImageUtil.fileToBase64(pickedFile);
```

## `getDimensions`

Menerima `File` (object URL sementara) atau `string` (URL / data URL).

```typescript
const { width, height } = await ImageUtil.getDimensions(file);
```

## `compressAndResize`

Resize proporsional ke dalam kotak `maxWidth` × `maxHeight`, lalu `canvas.toBlob`.

| Opsi | Default | Keterangan |
| --- | --- | --- |
| `maxWidth` | `1920` | Lebar maks. |
| `maxHeight` | `1080` | Tinggi maks. |
| `quality` | `0.8` | JPEG/WebP quality `0.1`–`1` |
| `mimeType` | `'image/jpeg'` | `'image/jpeg' \| 'image/png' \| 'image/webp'` |

```typescript
const blob = await ImageUtil.compressAndResize(file, {
  maxWidth: 1024,
  maxHeight: 1024,
  quality: 0.85,
  mimeType: 'image/webp',
});

const toUpload = ImageUtil.blobToFile(blob, 'photo.webp');
formData.append('photo', toUpload);
```

## `validateImage`

Validasi MIME dan ukuran; **tidak** dipanggil otomatis oleh `app-single-image` (komponen punya rules `accept` / `maxSizeMb` sendiri).

| Opsi | Default |
| --- | --- |
| `maxSizeMB` | `5` |
| `allowedTypes` | `image/jpeg`, `image/png`, `image/webp` |

```typescript
const { isValid, errorMessage } = ImageUtil.validateImage(file, {
  maxSizeMB: 2,
  allowedTypes: ['image/jpeg', 'image/png'],
});
```

## `generateAvatarPlaceholder`

Data URL lingkaran + inisial (kata pertama + kata terakhir nama).

```typescript
const src = ImageUtil.generateAvatarPlaceholder('Syahrul Setiawan', 128);
// <img [src]="src" alt="" />
```

Parameter opsional: `bgColor` (default `#2563eb`), `textColor` (default `#ffffff`).

## Alur upload gambar di feature

1. User memilih file lewat `app-single-image` / `app-form-field` → `FormControl` berisi `File | string | null`.
2. Di `submit()`, jika `value instanceof File`:
   - opsional `compressAndResize` → `blobToFile`
   - `FormData` / API
3. Jika `value` masih `string` → anggap URL lama; skip upload atau kirim id saja.

```typescript
protected async submit(): Promise<void> {
  const raw = this.form.controls.avatar.value;
  if (!(raw instanceof File)) {
    /* URL/null — logic edit */
    return;
  }
  const blob = await ImageUtil.compressAndResize(raw, { maxWidth: 512, maxHeight: 512 });
  const file = ImageUtil.blobToFile(blob, raw.name.replace(/\.\w+$/, '.webp') || 'avatar.webp');
  const body = new FormData();
  body.append('avatar', file);
  // await this.api.upload(body);
}
```

## Catatan

- Butuh lingkungan browser (`FileReader`, `Image`, `canvas`).
- `compressAndResize` membaca file via `fileToBase64` dulu (dua kali decode di memori — cukup untuk ukuran form biasa).
- Untuk dokumen non-gambar gunakan [file-uploader.md](./file-uploader.md) + `file-uploader.utils.ts`, bukan `ImageUtil`.
- Belum ada unit test khusus; perilaku mengikuti implementasi di source.