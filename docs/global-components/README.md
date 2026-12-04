# Global components

Komponen di `src/app/core/components/`. Boleh dipakai feature mana pun, dan tidak tahu domain feature apa pun. Satu file di folder ini menjelaskan satu komponen.

| Komponen | Selector / API | Dokumen |
| --- | --- | --- |
| Toast | `appToast()` → `AppToast` | [app-toast.md](./app-toast.md) |
| Alert dialog | `appAlert()` → `AppAlertDialogComponent` | [app-alert-dialog.md](./app-alert-dialog.md) |
| Confirm dialog | `ConfirmService.open()` → `ConfirmDialogComponent` | [confirm-dialog.md](./confirm-dialog.md) |
| Async combobox | `<app-async-combobox>` | [async-combobox.md](./async-combobox.md) |
| Import data dialog | `<app-import-data-dialog>` | [import-data-dialog.md](./import-data-dialog.md) |
| Datatable filter | `<app-datatable-filter>` | [datatable-filter.md](./datatable-filter.md) |
| Date range filter | `<app-date-range-filter>` | [date-range-filter.md](./date-range-filter.md) |
| Status filter | `<app-status-filter>` | [status-filter.md](./status-filter.md) |
| Empty data | `<app-empty-data>` | [empty-data.md](./empty-data.md) |
| **Form field** | `<app-form-field>` | [form-field.md](./form-field.md) |
| **Display field** | `<app-display-field>` | [display-field.md](./display-field.md) |
| **Single image** | `<app-single-image>` | [single-image.md](./single-image.md) |
| **File uploader** | `<app-file-uploader>` | [file-uploader.md](./file-uploader.md) |
| **Attachment uploader** | `<app-attachment-uploader>` | [attachment-uploader.md](./attachment-uploader.md) |
| **Multi image uploader** | `<app-multi-image-uploader>` | [multi-image-uploader.md](./multi-image-uploader.md) |
| Responsive shell | `<app-responsive-shell>` | [responsive-shell.md](./responsive-shell.md) |
| Form shell single | `form[appFormShellSingle]` | [form-shell-single.md](./form-shell-single.md) |
| Form shell master-detail | `form[appFormShellMasterDetail]` | [form-shell-master-detail.md](./form-shell-master-detail.md) |
| Form wizard | `form[appFormWizard]` | [form-wizard.md](./form-wizard.md) |
| Number format | `<app-number-format>` | [number-format.md](./number-format.md) |
| Number input | `<app-number-input>` | [number-input.md](./number-input.md) |
| Search input | `<app-search-input>` | [search-input.md](./search-input.md) |
| Setting format angka | `<app-setting>` | [app-setting.md](./app-setting.md) |
| Number format toggle | `<app-number-format-toggle>` | [number-format-toggle.md](./number-format-toggle.md) |
| Card skeleton | `<spartan-skeleton-card>` | [card-skeleton.md](./card-skeleton.md) |
| Form skeleton | `<spartan-skeleton-form>` | [form-skeleton.md](./form-skeleton.md) |
| Table skeleton | `<spartan-skeleton-table>` | [table-skeleton.md](./table-skeleton.md) |
| Text skeleton | `<spartan-skeleton-text>` | [text-skeleton.md](./text-skeleton.md) |

### Utilitas (`core/utils/`)

| Util | API | Dokumen |
| --- | --- | --- |
| Image util | `ImageUtil` (static) | [image-util.md](./image-util.md) |

## Form, shell, dan upload

Panduan menyatukan `FormField`, gambar, file, dan `FormShellSingle`: **[form-upload-guide.md](./form-upload-guide.md)**

| Lapisan | Dokumen |
| --- | --- |
| Semua tipe `app-form-field` | [form-field.md](./form-field.md) |
| Gambar (avatar / preview) | [single-image.md](./single-image.md) |
| Kompresi / base64 gambar (submit) | [image-util.md](./image-util.md) |
| Dokumen satu file | [file-uploader.md](./file-uploader.md) |
| Lampiran multi-file | [attachment-uploader.md](./attachment-uploader.md) |
| Galeri multi-gambar | [multi-image-uploader.md](./multi-image-uploader.md) |
| Card form (header/footer) | [form-shell-single.md](./form-shell-single.md) |

Demo lengkap di route **`/example`** (`AppShell`): upload demos (`attachment-uploader-demo`, `multi-image-uploader-demo`, `form-file-demo`, `form-image-demo`, `invoice-quick-form`), toast/alert, dan lain-lain.

## Aturan main

- Komponen baru masuk sini hanya kalau dipakai lebih dari satu feature, atau memang bagian shared kernel (toast, dialog, format angka). Konsep milik satu feature tetap di `features/<nama>/ui/`. Lihat [architecture/ddd.md](../architecture/ddd.md).
- Pola komponen sama dengan feature: standalone, `OnPush`, `input()` / `output()` / `model()`, Spartan Helm via `*Imports`.
- Menambah komponen di `core/components/` = menambah satu file di folder ini dan satu baris di tabel atas (upload terkait form field: update juga [form-field.md](./form-field.md) dan panduan di atas bila ada tipe baru).