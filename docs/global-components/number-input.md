# Number input (`<app-number-input>`)

Input angka dengan auto-format saat mengetik. Nilai ke reactive form adalah **angka murni** (`number | null`); tampilan di field mengikuti **format global aktif** dari `NumberFormatContextService` (diubah lewat **Number Format** di Dashboard → sama dengan [`app-number-format`](./number-format.md) / [`app-setting`](./app-setting.md)): US `15,000,000`, UK `15.000.000`, dan sebaliknya untuk desimal.

- Lokasi: `src/app/core/components/number-input/`
- Class: `NumberInput`
- Import: `import { NumberInput } from '../../core/components/number-input';`
- CVA: pakai `[formControl]` / `formControlName`

## API

| Nama | Jenis | Default | Keterangan |
| --- | --- | --- | --- |
| `decimal` | `number` | `0` | Maks digit desimal. `0` = bilangan bulat |
| `allowNegative` | `boolean` | `true` | Izinkan `-` di awal |
| `min` / `max` | `number` | — | Clamp setelah parse |
| `format` | `string \| TemplateFormatNumber` | format global | Override (`us-format`, `uk-format`, …) |
| `prefix` / `suffix` | `string` | `''` | Addon visual (`hlmInputGroup`) |
| `placeholder` | `string` | `''` | Placeholder input |
| `inputId` | `string` | auto | Untuk `label for` dari `app-form-field` |
| `ariaDescribedby` | `string \| null` | `null` | A11y dari `app-form-field` |
| `ariaInvalid` | `boolean` | — | A11y dari `app-form-field` |

Huruf dan karakter tidak valid diblokir (`keydown` + sanitasi `input`/`paste`).

**Tampilan vs model:** mengetik `15000000` menampilkan teks terformat sesuai mode (mis. `15,000,000` US atau `15.000.000` UK), sementara `FormControl.value` tetap **angka** `15000000`.

## Contoh mandiri

```html
<app-number-input [formControl]="qty" [decimal]="0" [allowNegative]="false" />
```

## Dengan `app-form-field`

Gunakan `type="numberInput"` (bukan `type="number"` HTML):

```html
<app-form-field
  type="numberInput"
  label="Grand total"
  placeholder="Masukkan nominal"
  [control]="form.controls.grandTotal"
  [fieldProps]="{ decimal: 0, allowNegative: false, min: 0 }"
/>
```

Lihat [form-field.md](./form-field.md). Control: `FormControl<number | null>`.

Alternatif: `type="custom"` + `<app-number-input>` di slot (kurang disarankan).

## Demo

| Demo | Path |
| --- | --- |
| Purchase form | `features/belajar/belajar-form/form/purchase-form/` |

## Catatan teknis

- `type="text"` + `inputmode="decimal"` (bukan `type="number"`) agar format ribuan/desimal tidak bentrok dengan browser.
- Format memakai pemisah dari `NumberFormatContextService`; logika parse/format di `number-input.util.ts`.
- Test: `number-input.spec.ts`.