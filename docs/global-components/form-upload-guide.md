# Panduan form field & upload

Ringkasan cara menyusun form reactive di template ini: shell card, field seragam, dan tiga pola upload.

## Stack

```mermaid
flowchart TB
  subgraph feature["Feature"]
    FG["FormGroup + submit()"]
  end
  subgraph shell["Layout optional"]
    FSS["form[appFormShellSingle]"]
  end
  subgraph fields["Field UI"]
    FF["app-form-field"]
  end
  subgraph upload["Upload khusus"]
    SI["app-single-image"]
    FU["app-file-uploader"]
  end
  FG --> FSS
  FSS --> FF
  FF --> SI
  FF --> FU
```

| Kebutuhan | Pilih | Dokumen |
| --- | --- | --- |
| Label + input teks/select/textarea | `app-form-field` | [form-field.md](./form-field.md) |
| Satu tanggal / rentang tanggal | `type="date"` / `type="dateRange"` | [form-field.md](./form-field.md) |
| Pilihan dari API | `type="asyncCombobox"` | [async-combobox.md](./async-combobox.md) |
| Satu gambar + preview | `type="image"` / `type="avatar"` | [single-image.md](./single-image.md) |
| Satu file dokumen | `type="file"` | [file-uploader.md](./file-uploader.md) |
| Card judul + Batal/Simpan | `appFormShellSingle` | [form-shell-single.md](./form-shell-single.md) |
| Banyak file / lampiran daftar | `app-attachment-uploader` | [attachment-uploader.md](./attachment-uploader.md) |
| Banyak gambar + primary + reorder | `app-multi-image-uploader` | [multi-image-uploader.md](./multi-image-uploader.md) |

## Pola di feature

1. Definisikan `FormGroup` dan tipe nilai di `models/` feature.
2. Tiped `FormControl` sesuai tipe field (`File | null`, `File | string | null` untuk gambar, `Date | null` / `[Date, Date] | null` untuk tanggal, dll.).
3. `submit()`: jika `invalid` → `markAllAsTouched()`; jika valid → `getRawValue()` lalu API.
4. Import `ReactiveFormsModule` + `FormField` (+ `FormShellSingle` jika dipakai).

Upload ke API:

- **Gambar**: kirim `File` jika `value instanceof File`; jika `string`, anggap URL lama / skip upload. Opsional kompresi: [image-util.md](./image-util.md).
- **Dokumen**: `File | null` → `FormData` atau endpoint khusus.

## Contoh gabungan (Dashboard)

Route **Dashboard** di dalam `AppShell` memuat:

| Section UI | Kode |
| --- | --- |
| Form teks + shell | `features/dashboard/ui/invoice-quick-form/` |
| Gambar | `features/dashboard/ui/form-image-demo/` |
| File tunggal | `features/dashboard/ui/form-file-demo/` |

## Kapan tidak pakai `app-form-field`

- **Pencarian debounced string** → [search-input.md](./search-input.md) (`app-search-input`).
- **Autocomplete async di luar card field** → [async-combobox.md](./async-combobox.md) (combobox dengan label sendiri). Di dalam form, pakai `type="asyncCombobox"`.
- **Rentang tanggal + preset tabel** → [date-range-filter.md](./date-range-filter.md). Di dalam form, pakai `type="dateRange"`.
- Dialog impor massal → [import-data-dialog.md](./import-data-dialog.md) (`ImportDataDialogComponent`).

Feedback non-form:

- Toast → [app-toast.md](./app-toast.md)
- Alert sekali tombol → [app-alert-dialog.md](./app-alert-dialog.md)
- Konfirmasi Ya/Batal → [confirm-dialog.md](./confirm-dialog.md)

## Checklist komponen baru di `core/components/`

1. Standalone, `OnPush`, `input()` / `output()`.
2. Satu file markdown di folder ini + baris di [README.md](./README.md).
3. Jika cocok sebagai tipe `app-form-field`, tambah cabang di `form-field.html` + baris di [form-field.md](./form-field.md).