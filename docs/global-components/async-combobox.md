# Async Combobox (`<app-async-combobox>`)

Reusable global autocomplete component dengan **asynchronous search**, menggunakan Spartan UI (`hlm-autocomplete`).

Component memungkinkan user mencari dan memilih data dari sumber eksternal seperti REST API, service, atau state management.

Alur utama:

1. User mengetik keyword.
2. Component melakukan debounce.
3. Keyword divalidasi berdasarkan `minSearchLength`.
4. Component memanggil `loadOptions`.
5. Hasil pencarian ditampilkan sebagai opsi.
6. User memilih salah satu opsi.
7. Selected value dikembalikan dalam bentuk objek domain penuh (`T`).

Component menggunakan generic `T` sehingga dapat digunakan untuk berbagai kebutuhan tanpa bergantung pada struktur entity tertentu.

## 1. Lokasi dan struktur

- Lokasi: `src/app/core/components/async-combobox/`
- Class: `AsyncCombobox<T>`
- Selector: `app-async-combobox`
- Import:

```typescript
import { AsyncCombobox } from '../../core/components/async-combobox';
```

### Integration

Component mendukung dua mekanisme binding:

1. Angular Model Input (`[(value)]`).
2. Angular Forms melalui `ControlValueAccessor` (CVA).

Keduanya merupakan alternatif binding, bukan mekanisme yang perlu digunakan secara bersamaan pada satu instance.

## 2. Component API

### Inputs

| Nama | Jenis | Default | Keterangan |
|---|---|---|---|
| `value` | `model<T \| null>` | `null` | Selected value berupa objek penuh, bukan hanya ID |
| `label` | `string` | `undefined` | Label field |
| `isRequired` | `boolean` | `false` | Menampilkan indikator required berupa bintang merah |
| `placeholder` | `string` | `'Search...'` | Placeholder input pencarian |
| `loadOptions` | `(keyword: string, limit: number) => Observable<T[]>` | Wajib | Callback untuk mengambil data |
| `getOptionLabel` | `(option: T) => string` | Wajib | Callback untuk mendapatkan teks yang ditampilkan |
| `getOptionValue` | `(option: T) => unknown` | Wajib | Callback untuk mendapatkan identitas unik opsi |
| `debounceMs` | `number` | `300` | Delay sebelum pencarian dijalankan |
| `minSearchLength` | `number` | `0` | Minimum karakter untuk menjalankan pencarian |
| `disabled` | `boolean` | `false` | Menonaktifkan component |
| `clearable` | `boolean` | `true` | Mengaktifkan tombol clear |
| `emptyText` | `string` | `'No results found'` | Pesan ketika hasil pencarian kosong |
| `loadingText` | `string` | `'Loading...'` | Pesan ketika request berjalan |
| `errorText` | `string` | `'Unable to load options'` | Pesan ketika request gagal |

### Callback contract

#### `loadOptions`

```typescript
(keyword: string, limit: number) => Observable<T[]>
```

Ketentuan:

- Menerima keyword pencarian yang sudah di-trim.
- Menerima limit maksimum hasil pencarian.
- Mengembalikan `Observable<T[]>`.
- Tidak bertanggung jawab atas debounce karena sudah ditangani component.
- Tidak perlu melakukan pemotongan hasil menjadi 10 item karena component menangani batas tersebut.
- Error dari API akan ditangkap oleh component sehingga tidak menyebabkan stream pencarian berhenti.

Limit internal maksimum adalah **10 item**.

#### `getOptionLabel`

```typescript
(option: T) => string
```

Mengembalikan teks yang akan ditampilkan pada dropdown dan selected value.

#### `getOptionValue`

```typescript
(option: T) => unknown
```

Mengembalikan unique identifier untuk kebutuhan:

- Tracking Angular `@for`.
- Membandingkan equality antar opsi.
- Menentukan selected option.
- Menghindari ketergantungan pada object reference.

Nilai yang dikembalikan harus stabil dan unik untuk setiap opsi.

## 3. Search behavior

Pencarian harus memiliki alur reactive yang konsisten.

### Debounce dan request management

Gunakan pendekatan RxJS seperti:

- `debounceTime`
- `distinctUntilChanged`
- `switchMap`
- `catchError`
- `finalize`

Ketentuan:

1. Request hanya dijalankan setelah debounce selesai.
2. Keyword yang sama tidak boleh menghasilkan request berulang.
3. Gunakan `switchMap` agar subscription pencarian sebelumnya dibatalkan ketika keyword baru masuk.
4. Response dari pencarian sebelumnya tidak boleh menimpa hasil pencarian terbaru.
5. Loading state harus selalu konsisten.
6. Error pada satu request tidak boleh menghentikan stream pencarian berikutnya.

### Minimum search length

Sebelum request dijalankan:

- Keyword harus di-trim.
- Panjang keyword dibandingkan dengan `minSearchLength`.
- Jika belum memenuhi minimum, jangan panggil `loadOptions`.
- Kosongkan hasil pencarian sebelumnya agar tidak menampilkan opsi yang sudah tidak relevan.

Contoh:

| Keyword | minSearchLength | Request |
|---|---:|---|
| `''` | 0 | Ya |
| `jo` | 3 | Tidak |
| `john` | 3 | Ya |
| `'   '` | 0 | Tidak |
| `john` | 0 | Ya |

Khusus `minSearchLength: 0`, pencarian kosong boleh memanggil `loadOptions('', limit)` untuk mendukung kebutuhan initial options.

Namun, keyword kosong tidak perlu dikirim berulang kali jika tidak ada perubahan pada query.

### Loading state

Ketika request berjalan:

- Tampilkan indikator loading.
- Tampilkan `loadingText`.
- Hindari menampilkan empty state sebelum request selesai.
- Jangan izinkan pemilihan opsi dari hasil pencarian yang sudah tidak relevan.

### Empty state

Bedakan kondisi berikut:

1. Belum ada keyword yang memenuhi minimum pencarian.
2. Request selesai tetapi tidak menghasilkan data.
3. Request gagal.

Gunakan `emptyText` untuk kondisi kedua dan `errorText` untuk kondisi ketiga.

### Error handling

Jika `loadOptions` mengalami error:

- Tangkap error di dalam pipeline RxJS.
- Kosongkan hasil pencarian yang relevan.
- Tampilkan `errorText`.
- Pastikan loading kembali false.
- Jangan melempar error ke template.
- Pastikan pencarian berikutnya tetap dapat dilakukan.

## 4. Selection behavior

Selected value harus selalu berupa objek domain penuh (`T | null`).

Ketentuan:

1. Ketika user memilih opsi, simpan seluruh objek sebagai selected value.
2. Tampilkan label menggunakan `getOptionLabel`.
3. Equality ditentukan menggunakan `getOptionValue`, bukan object reference.
4. Ketika hasil pencarian berubah, selected value tidak boleh otomatis hilang.
5. Selected value harus tetap dapat ditampilkan meskipun objek tersebut tidak terdapat dalam hasil pencarian terbaru.
6. Memilih opsi yang sama tidak boleh menghasilkan perubahan value yang tidak diperlukan.

### Clear behavior

Jika `clearable: true`:

- Tampilkan tombol clear sesuai behavior dan desain Spartan UI.
- Clear harus mengembalikan selected value menjadi `null`.
- Kosongkan keyword pencarian.
- Kosongkan hasil pencarian sebelumnya.
- Sinkronkan perubahan ke `[(value)]` atau CVA.
- Jangan memicu request pencarian yang tidak diperlukan hanya karena proses clear.

Jika `clearable: false`, tombol clear tidak ditampilkan.

## 5. Keyboard dan accessibility

Component harus mendukung navigasi keyboard secara natural.

| Keyboard | Behavior |
|---|---|
| `ArrowDown` | Memilih fokus opsi berikutnya |
| `ArrowUp` | Memilih fokus opsi sebelumnya |
| `Enter` | Memilih opsi yang sedang difokuskan |
| `Escape` | Menutup dropdown |
| `Tab` | Melanjutkan navigasi normal dan menandai control sebagai touched ketika meninggalkan field |

Accessibility:

- Gunakan semantic combobox/listbox sesuai pola accessibility Spartan UI.
- Gunakan ARIA attributes yang sesuai.
- Pastikan selected option memiliki status yang benar.
- Pastikan active option dapat dikenali screen reader.
- Pastikan focus management tidak menyebabkan kehilangan fokus ketika hasil pencarian diperbarui.

Jangan membuat ulang keyboard navigation jika sudah ditangani oleh `hlm-autocomplete`. Prioritaskan behavior native dari Spartan UI.

## 6. Disabled dan validation

### Disabled

Component dapat dinonaktifkan melalui:

- Input `[disabled]="true"`.
- `setDisabledState(true)` dari CVA.

Kedua mekanisme harus disinkronkan.

Ketika disabled:

- Input tidak dapat digunakan.
- Dropdown tidak dapat dibuka.
- Tidak ada request pencarian baru.
- Tombol clear tidak dapat digunakan.
- Selected value tetap dipertahankan.

### Required

`isRequired` hanya berfungsi sebagai indikator visual berupa bintang merah setelah label.

Validasi required tetap menjadi tanggung jawab Angular Forms.

Contoh:

```typescript
assignee: new FormControl<User | null>(
  null,
  Validators.required
)
```

Dengan demikian, `isRequired` tidak menggantikan `Validators.required`.

## 7. ControlValueAccessor (CVA)

Component harus mengimplementasikan:

```typescript
ControlValueAccessor
```

Implementasi wajib mencakup:

- `writeValue`
- `registerOnChange`
- `registerOnTouched`
- `setDisabledState`

Ketentuan:

1. `writeValue` memperbarui selected value dari parent form tanpa memicu callback `onChange`.
2. `registerOnChange` digunakan untuk mengirim perubahan selected value ke parent form.
3. `registerOnTouched` digunakan untuk menandai field sebagai touched ketika user meninggalkan control.
4. `setDisabledState` harus menyinkronkan status disabled.
5. Perubahan selected value dari user harus diteruskan ke parent form.
6. Perubahan value dari parent form tidak boleh menghasilkan event perubahan berulang.

Component harus kompatibel dengan:

- `formControl`
- `formControlName`
- `ngModel`

## 8. Contoh penggunaan

### A. Dashboard - DummyJSON

HTML:

```html
<app-async-combobox
  label="User"
  [isRequired]="true"
  placeholder="Cari nama, mis. john..."
  [loadOptions]="loadDummyJsonUsers"
  [getOptionLabel]="dummyJsonUserLabel"
  [getOptionValue]="dummyJsonUserValue"
  [debounceMs]="300"
  [minSearchLength]="3"
  [(value)]="demoDummyJsonUser"
/>
```

TypeScript:

```typescript
protected readonly demoDummyJsonUser =
  model<DummyJsonUser | null>(null);

protected readonly loadDummyJsonUsers = (
  keyword: string,
  limit: number,
): Observable<DummyJsonUser[]> =>
  this.http
    .get<DummyJsonUserSearchResponse>(
      DUMMYJSON_USERS_SEARCH,
      {
        params: {
          q: keyword,
          limit: String(limit),
        },
      },
    )
    .pipe(map((res) => res.users));

protected readonly dummyJsonUserLabel = (
  user: DummyJsonUser,
): string =>
  `${user.firstName} ${user.lastName} (${user.email})`;

protected readonly dummyJsonUserValue = (
  user: DummyJsonUser,
): number => user.id;
```

Contoh hidup:

- `features/dashboard/dashboard.ts`
- `features/dashboard/dashboard.html`
- Kartu **Async combobox**

### B. Reactive Forms

TypeScript:

```typescript
form = new FormGroup({
  assignee: new FormControl<User | null>(
    null,
    Validators.required,
  ),
});
```

HTML:

```html
<app-async-combobox
  label="Assignee"
  [isRequired]="true"
  [formControl]="form.controls.assignee"
  [loadOptions]="loadUsers"
  [getOptionLabel]="userLabel"
  [getOptionValue]="userId"
/>
```

Import `ReactiveFormsModule` pada komponen induk.

### C. Angular ngModel

```html
<app-async-combobox
  label="User"
  [(ngModel)]="selectedUser"
  [loadOptions]="loadUsers"
  [getOptionLabel]="userLabel"
  [getOptionValue]="userId"
/>
```

Import `FormsModule` pada komponen induk.

Catatan: `[(ngModel)]` menggunakan CVA. Berbeda dengan `[(value)]` yang menggunakan Angular Model Input.

## 9. Integrasi dengan app-form-field

Tiga pendekatan:

1. **`type="asyncCombobox"`** — label/required/error dari form field; callback lewat `fieldProps` (disarankan di dalam form).
2. **Standalone** dengan `label="..."` pada combobox.
3. **`type="custom"`** + slot jika butuh markup khusus.

Input `[inputId]` sinkron dengan `for` label form field. Referensi: [form-field.md](./form-field.md) bagian `asyncCombobox`.

## 10. Design dan UX guidelines

Component harus mengikuti desain global project dan Spartan UI.

Ketentuan:

- Konsisten dengan tinggi input global.
- Konsisten dengan border, radius, typography, dan spacing.
- Label dan required indicator mengikuti standar form lainnya.
- Dropdown memiliki visual hierarchy yang jelas.
- Loading, empty, dan error state harus mudah dibedakan.
- Selected value harus mudah dikenali.
- Disabled state harus terlihat jelas.
- Clear button tidak boleh mengganggu area input.
- Hindari layout shift ketika loading atau hasil pencarian muncul.
- Tetap responsif pada ukuran layar kecil.
- Ikuti theme light dan dark jika keduanya tersedia.

Jangan membuat desain baru yang berbeda dari design system global.

## 11. Performance dan lifecycle

Ketentuan implementasi:

1. Batasi hasil maksimal menjadi 10 item di sisi client.
2. Gunakan `getOptionValue` untuk equality dan tracking.
3. Gunakan RxJS subscription management yang aman.
4. Hindari memory leak ketika component destroyed.
5. Jangan melakukan request berulang akibat perubahan internal selected value.
6. Jangan melakukan request ketika component disabled.
7. Jangan menyimpan hasil pencarian lama sebagai hasil keyword baru.
8. Pastikan perubahan input callback tidak menyebabkan subscription atau request yang tidak diperlukan.
9. Jangan mengubah selected value hanya karena hasil pencarian diperbarui.

## 12. Out of scope

Untuk saat ini component tidak perlu mendukung:

- Infinite scroll.
- Server-side pagination.
- Multi selection.
- Grouped options.
- Custom option template.
- Create new option.
- Cascading autocomplete.
- Advanced filtering.

Fokus pada single selection dengan asynchronous search yang stabil.

## 13. Testing

File test:

`async-combobox.spec.ts`

Minimal test cases:

### Rendering

- Component dapat dirender.
- Label dapat ditampilkan.
- Required indicator dapat ditampilkan.
- Placeholder dapat ditampilkan.
- Disabled state bekerja.

### Search

- Debounce berjalan sesuai konfigurasi.
- `minSearchLength` bekerja.
- Keyword di-trim.
- Keyword yang sama tidak memicu request berulang.
- Limit tidak pernah melebihi 10.
- Hasil pencarian ditampilkan dengan benar.

### Async behavior

- Loading state muncul ketika request berjalan.
- Loading state hilang setelah request selesai.
- Error state ditampilkan ketika request gagal.
- Pencarian berikutnya tetap bekerja setelah error.
- Request sebelumnya dibatalkan ketika keyword berubah.
- Response lama tidak menimpa hasil terbaru.

### Selection

- User dapat memilih opsi.
- Selected value berupa objek penuh.
- Equality menggunakan `getOptionValue`.
- Selected value tetap tampil ketika hasil pencarian berubah.
- Clear mengembalikan value menjadi `null`.
- Clear tidak memicu request yang tidak diperlukan.

### CVA

- `writeValue` memperbarui selected value.
- `onChange` terpanggil ketika user memilih opsi.
- `onTouched` terpanggil ketika control ditinggalkan.
- `setDisabledState` bekerja.
- Tidak ada callback `onChange` ketika parent memanggil `writeValue`.

### Accessibility

- Keyboard navigation bekerja.
- Escape menutup dropdown.
- Enter memilih opsi aktif.
- Focus tidak hilang ketika hasil pencarian diperbarui.

## 14. Implementation priority

Urutan pengerjaan:

1. Review implementasi component saat ini.
2. Pertahankan API yang sudah digunakan oleh dashboard dan module lainnya.
3. Perbaiki asynchronous search pipeline dan race condition.
4. Pastikan selection dan selected value konsisten.
5. Pastikan CVA dan Model Input bekerja dengan benar.
6. Lengkapi loading, empty, dan error state.
7. Lengkapi keyboard accessibility.
8. Tambahkan atau perbaiki unit test.
9. Pastikan seluruh penggunaan component yang sudah ada tidak mengalami breaking changes.

**Important:** Jangan melakukan rewrite total jika implementasi sekarang sudah benar. Prioritaskan perbaikan incremental dan backward compatibility.

Pastikan component tetap generic, reusable, dan tidak memiliki dependency terhadap entity atau module bisnis tertentu.
