# Attachment uploader (`<app-attachment-uploader>`)

Panel **multi-file** untuk lampiran: dropzone, daftar dengan ikon tipe, total ukuran, hapus per item / hapus semua. **Tidak** diintegrasikan ke `app-form-field` — komponen mandiri untuk form yang lebih kaya atau halaman detail.

- Lokasi: `src/app/core/components/attachment-uploader/`
- Class: `AttachmentUploader`
- Import: `import { AttachmentUploader, type AttachmentItem } from '../../core/components/attachment-uploader';`
- Validasi file: [`validateFile`](./file-uploader.md) dari `file-uploader.utils.ts` (ekstensi + MIME default per ekstensi)

Bandingkan dengan:

| Kebutuhan | Komponen |
| --- | --- |
| Satu file di dalam form field | [file-uploader.md](./file-uploader.md) + `type="file"` |
| Banyak lampiran + daftar + metadata | **Attachment uploader** (ini) |

## Model `AttachmentItem`

| Field | Keterangan |
| --- | --- |
| `id` | UUID lokal (track list) |
| `name`, `size` | Nama dan byte |
| `file?` | `File` untuk unggahan baru; kosong untuk baris dari API |
| `uploadedAt?` | Untuk teks relatif "baru saja" / "N mnt lalu" |
| `status?` | Contoh: `Ready`, `Verified` — tampil di meta baris |
| `badges?` | Chip opsional di kanan (desktop) |

## Binding nilai

**Opsi A — `FormControl<AttachmentItem[]>` (disarankan di reactive form)**

```html
<app-attachment-uploader
  [control]="form.controls.attachments"
  [maxFiles]="10"
  (validationError)="showUploadWarning($event)"
/>
```

```typescript
attachments: new FormControl<AttachmentItem[]>([], { nonNullable: true }),
```

**Opsi B — input + output**

```html
<app-attachment-uploader
  [value]="items()"
  (filesChange)="items.set($event)"
/>
```

Jika `control` di-set, nilai control yang menang; `value` dipakai saat tidak ada control.

## API

| Nama | Jenis | Default | Keterangan |
| --- | --- | --- | --- |
| `title` | `string` | `'Lampiran'` | Judul panel |
| `securityBadgeText` | `string \| null` | `null` | Badge hijau di header; `null` = sembunyi |
| `value` | `AttachmentItem[]` | `[]` | Daftar awal tanpa control |
| `control` | `FormControl<AttachmentItem[] \| null> \| null` | `null` | Opsional |
| `multiple` | `boolean` | `true` | `false` = file baru mengganti seluruh daftar |
| `allowedExtensions` | `string[]` | PDF, Office, gambar, CSV | Atribut `accept` |
| `maxSizeMb` | `number` | `10` | Per file |
| `maxFiles` | `number \| null` | `null` | `null` = tidak dibatasi |
| `disabled` | `boolean` | `false` | + `control.disabled` |

| Output | Keterangan |
| --- | --- |
| `filesChange` | Daftar terbaru setelah tambah/hapus/clear |
| `validationError` | Satu string gabungan jika ada file ditolak (tipe/ukuran/kuota) |

Komponen **tidak** memanggil API upload; feature mengirim `item.file` di `submit()`.

## Contoh submit

```typescript
protected submit(): void {
  const items = this.form.controls.attachments.value;
  const formData = new FormData();
  for (const item of items) {
    if (item.file) formData.append('attachments', item.file, item.name);
  }
  // await this.api.upload(formData);
}
```

## Item dari server (edit)

Hydrate tanpa `file`:

```typescript
this.form.controls.attachments.setValue([
  {
    id: 'server-42',
    name: 'kontrak.pdf',
    size: 2400000,
    uploadedAt: new Date('2025-01-01'),
    status: 'Verified',
    badges: ['SHA-256 Verified'],
  },
]);
```

## Catatan

- Validasi gagal tidak mengubah daftar yang sudah valid; hanya memicu `validationError`.
- `linkedSignal` menjaga UI sinkron dengan control/value.
- Contoh hidup: menu sidebar **Dashboard** (card pertama **Attachment uploader**, `features/dashboard/ui/attachment-uploader-demo/`) — ada satu item seed tanpa `file` (simulasi edit).
- Test: `attachment-uploader.spec.ts`