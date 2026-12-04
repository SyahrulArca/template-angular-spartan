# Multi image uploader (`<app-multi-image-uploader>`)

Galeri **beberapa gambar**: grid kartu, tambah (klik/drag file), reorder (CDK drag atau tombol panah), pilih **gambar utama**, lightbox `<dialog>`, status `pending` / `uploading` / `uploaded` / `error`.

**Tidak** memakai `app-form-field`. Komponen terkontrol: parent memegang `ImageItem[]` dan upload API.

- Lokasi: `src/app/core/components/multi-image-uploader/`
- Class: `MultiImageUploader`
- Import: `import { MultiImageUploader, type ImageItem } from '../../core/components/multi-image-uploader';`
- Util: `multi-image-uploader.utils.ts`, duplikat file: `isSameFile` dari `file-uploader.utils.ts`

## `ImageItem`

| Field | Keterangan |
| --- | --- |
| `id` | UUID lokal atau id server |
| `name`, `url` | Nama file & sumber preview (URL server atau blob dari komponen) |
| `file?` | Ada untuk file baru; tidak ada untuk baris server |
| `size?`, `mimeType?` | Metadata |
| `isPrimary?` | Gambar utama (dinormalisasi komponen) |
| `status?` | `pending` \| `uploading` \| `uploaded` \| `error` |
| `progress?` | 0–100 saat `uploading` |

## Konfigurasi

`[config]="Partial<MultiImageUploaderConfig>"` digabung dengan `DEFAULT_MULTI_IMAGE_CONFIG`:

| Kunci | Default | Keterangan |
| --- | --- | --- |
| `multiple` | `true` | `false` → batas efektif 1 |
| `maxFiles` | `10` | |
| `maxFileSize` | 5 MB (byte) | |
| `accept` | JPEG, PNG, WebP, GIF | |
| `disabled` / `readonly` | `false` | `readonly` sembunyikan tile tambah |
| `sortable` | `true` | CDK drag + tombol geser |
| `showPreview` / `showPrimaryAction` | `true` | |
| `primaryFollowsOrder` | `false` | `true` → gambar pertama selalu utama (ikut reorder) |

## Binding wajib

```html
<app-multi-image-uploader
  [images]="images()"
  [config]="{ maxFiles: 8 }"
  (imagesChange)="images.set($event)"
  (onAdd)="uploadNew($event)"
  (onRemove)="deleteRemote($event)"
  (onReorder)="saveOrder($event)"
  (onPrimaryChange)="savePrimary($event)"
/>
```

Parent **harus** menulis balik setiap `imagesChange` (array immutable baru).

## Output

| Event | Kapan |
| --- | --- |
| `imagesChange` | Setiap commit (tambah/hapus/reorder/primary) |
| `onAdd` | File baru lolos validasi (sebelum upload selesai) |
| `onRemove` | User hapus kartu |
| `onReorder` | Setelah drag atau tombol geser |
| `onPrimaryChange` | Primary berganti |
| `onPreview` | Lightbox dibuka |

Upload HTTP **bukan** tanggung jawab komponen: di `onAdd`, set `status: 'uploading'` lalu `uploaded` / `error` lewat patch array parent (lihat demo).

## Primary

- `primaryFollowsOrder: false` (default): user pilih bintang; reorder tidak mengubah utama.
- `primaryFollowsOrder: true`: item indeks 0 selalu utama; aksi bintang disembunyikan.
- Hapus item utama → primary pindah ke tetangga (`removeImage` di utils).

## Object URL

Blob URL dibuat saat file dipilih; di-revoke saat hapus atau destroy komponen. **Jangan** revoke URL server.

## Lightbox

`ImagePreviewDialog` memakai `<dialog showModal>` (native), panah kiri/kanan, Escape, klik backdrop.

## Pemisahan upload lain

| Kebutuhan | Komponen |
| --- | --- |
| Satu gambar + form field | [single-image.md](./single-image.md) |
| Satu file dokumen | [file-uploader.md](./file-uploader.md) |
| Multi dokumen non-gambar | [attachment-uploader.md](./attachment-uploader.md) |
| Multi gambar galeri | **Ini** |

Contoh hidup: **Dashboard** → card **Multi image uploader** (`features/dashboard/ui/multi-image-uploader-demo/`).

Test: `multi-image-uploader.spec.ts`.