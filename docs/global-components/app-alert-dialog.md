# Alert dialog (`appAlert`)

Dialog informasi satu tombol (SweetAlert-style): ikon tipe, judul, deskripsi opsional, tombol OK. Buka lewat fungsi **`appAlert()`**; komponen `AppAlertDialogComponent` hanya isi dialog.

- Lokasi: `src/app/core/components/app-alert-dialog/`
- Import: `import { appAlert } from '../../core/components/app-alert-dialog';`
- Service: `AppAlertService` di `core/services/app-alert/` — di-bind sekali di `app.config.ts` via `bindAppAlertService`

Bedakan dengan:

- [app-toast.md](./app-toast.md) — notifikasi non-blokir di pojok layar
- [confirm-dialog.md](./confirm-dialog.md) — Ya/Batal yang mengembalikan `boolean`

## API

`appAlert(options: AppAlertOptions): void`

| Opsi | Tipe | Default | Keterangan |
| --- | --- | --- | --- |
| `type` | `'success' \| 'error' \| 'warning' \| 'info'` | wajib | Aksen ikon dan gaya |
| `title` | `string` | wajib | Judul dialog |
| `description` | `string` | — | Paragraf bawah judul |
| `confirmLabel` | `string` | `'OK'` | Satu-satunya tombol aksi |

Tidak ada return value / Observable untuk pemanggil; tutup dialog = selesai.

## Contoh

```typescript
appAlert({ type: 'success', title: 'Item deleted successfully.' });

appAlert({
  type: 'warning',
  title: 'This action cannot be undone.',
  description: 'Periksa kembali sebelum melanjutkan.',
});

appAlert({
  type: 'success',
  title: 'Template is ready',
  description: 'Spartan alert dialog is wired and working.',
  confirmLabel: 'Got it',
});
```

Demo tombol di **Dashboard** (`features/dashboard/dashboard.ts`: `showAlertSuccess`, `showAlertInfo`, …).

## Bootstrap

`app.config.ts` memanggil:

```typescript
bindAppAlertService(inject(AppAlertService));
```

Tanpa ini, `appAlert()` melempar error *AppAlertService not initialized*.

## Catatan

- Pakai Spartan dialog (`HlmDialogService`) di belakang layar; jangan mount `AppAlertDialogComponent` manual di template feature.
- Untuk keputusan pengguna (lanjut/batal), gunakan `ConfirmService`, bukan `appAlert`.