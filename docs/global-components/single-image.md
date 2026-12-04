# Single image (`<app-single-image>`)

Uploader **satu gambar**: klik, drag-drop, preview, ganti, hapus. Dipakai langsung atau lewat `app-form-field` (`type="avatar"` / `type="image"`).

- Lokasi: `src/app/core/components/single-image/`
- Class: `SingleImage`
- Import: `import { SingleImage } from '../../core/components/single-image';`
- Default: `SINGLE_IMAGE_DEFAULTS` dari modul yang sama
- Wrapper form: [form-field.md](./form-field.md)

## Nilai `FormControl`

| Nilai | Arti |
| --- | --- |
| `File` | Baru dipilih user |
| `string` | URL gambar eksisting (form edit) |
| `null` | Kosong |

Preview: `File` → object URL; `string` → dipakai langsung sebagai `src`.

## Error klien

Diset ke control (bukan `Validators` Angular):

| Kunci | Kapan |
| --- | --- |
| `invalidType` | MIME/ekstensi di luar `accept` |
| `maxSize` | Ukuran > `maxSizeMb` |

Di dalam `app-form-field`, map lewat `errorMessages` atau biarkan fallback ke pesan default uploader.

## API

| Nama | Jenis | Default | Keterangan |
| --- | --- | --- | --- |
| `control` | `FormControl<File \| string \| null>` | — | Wajib |
| `variant` | `'avatar' \| 'regular'` | `'regular'` | Lingkaran 96px vs dropzone lebar (aspect video) |
| `accept` | `string` | `image/png,image/jpeg,image/webp` | Atribut `accept` input tersembunyi |
| `maxSizeMb` | `number` | `2` | Validasi ukuran |
| `placeholderText` | `string` | `'Pilih atau tarik gambar ke sini'` | Dropzone / `aria-label` |
| `disabled` | `boolean` | `false` | Atau `control.disabled` |
| `inputId` | `string` | `''` | `id` tombol pemilih (pasangan `<label for>`) |
| `ariaDescribedby` | `string \| null` | `null` | Hint/error dari parent (`app-form-field`) |

Tidak ada input `showErrors`: error inline hanya lewat control; di form field error ditampilkan sekali di bawah field.

## Pemakaian langsung

```html
<app-single-image
  [control]="photo"
  variant="avatar"
  [maxSizeMb]="2"
/>
```

```typescript
protected readonly photo = new FormControl<File | string | null>(
  'https://cdn.example/avatar.jpg',
);
```

## Lewat `app-form-field`

```html
<app-form-field
  [control]="form.controls.avatar"
  type="avatar"
  label="Foto profil"
  hint="PNG, JPEG, atau WebP · maks. 2 MB."
  [errorMessages]="{ invalidType: 'Format tidak didukung', maxSize: 'Ukuran melebihi batas' }"
  [fieldProps]="{ accept: 'image/png,image/jpeg,image/webp', maxSizeMb: 2 }"
/>

<app-form-field
  [control]="form.controls.cover"
  type="image"
  label="Sampul"
  placeholder="Unggah gambar sampul"
  [fieldProps]="{ maxSizeMb: 2 }"
/>
```

`placeholder` pada form field di-forward ke `placeholderText` bila `fieldProps.placeholderText` kosong.

## Utilitas gambar

Kompresi, base64, placeholder inisial: **[image-util.md](./image-util.md)** (`ImageUtil` di `core/utils/`). **Tidak** dipanggil otomatis oleh `SingleImage`; panggil di `submit()` feature setelah dapat `File`.

## Catatan

- Object URL untuk `File` di-revoke saat ganti file / destroy komponen.
- Submit form: feature yang membedakan `File` (upload baru) vs `string` (URL lama).
- Contoh hidup: `features/dashboard/ui/form-image-demo/`
- Test: `single-image.spec.ts`