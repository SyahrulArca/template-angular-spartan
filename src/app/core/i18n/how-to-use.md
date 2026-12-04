# How to use — Locale (JSON i18n)

File terjemahan: `public/locales/{en|id}/core.json` dan `app.json`.

- **`core.json`** — label shared: aksi, state kosong, validasi umum.
- **`app.json`** — label aplikasi: menu, judul halaman.

## Bootstrap

Sudah di-`provideLocale()` dari `app.config.ts` — bundle dimuat sebelum app jalan.

## Di component

```typescript
import { inject } from '@angular/core';
import { LocaleService } from '../../core/i18n';

export class Example {
  private readonly i18n = inject(LocaleService);

  label = () => this.i18n.t('menu.item.dashboard');
}
```

## Di template

```html
{{ 'action.save' | t }}
```

Import `LocalePipe` di `imports` component.

## Ganti bahasa

```typescript
await inject(LocaleService).setLocale('en');
```

Pilihan tersimpan di `localStorage` key `locale`; `<html lang>` ikut diperbarui.

## Key

Nested JSON → dot path, mis. `action.confirm`, `menu.item.tasks`.
