# Responsive shell (`<app-responsive-shell>`)

Kerangka tata letak responsif: header, sidebar, konten, dan footer. Tidak menyimpan data, tidak fetch, dan tidak tahu peran pengguna.

- Lokasi: `src/app/core/components/responsive-shell/`
- Class: `ResponsiveShell`
- Import: `import { ResponsiveShellImports } from '../../core/components/responsive-shell';`
- Dibangun di atas `HlmSidebarImports` (`@spartan-ng/helm/sidebar`) dan sheet Spartan untuk layar kecil. Style mengikuti tema **Nova** di proyek (`--radius` 0.625rem, token `background` / `border` / `sidebar`).

`ResponsiveShellImports` wajib di-import pemakai. Isinya komponen plus marker slot `[shellHeader]`, `[shellSidebar]`, dan `[shellFooter]`. Tanpa marker itu, shell menganggap slot kosong.

## Perilaku

| Layar   | Sidebar                                                                                                                                                                                                                                                                   |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ≥ 768px | Sidebar persisten, varian `inset`, bisa diciutkan jadi ikon. Tombol menu di header memanggil toggle Spartan (`Ctrl/Cmd+B` juga, bawaan sidebar).                                                                                                                          |
| < 768px | Sidebar permanen disembunyikan. Tombol yang sama membuka sheet kiri. Escape, klik backdrop, atau klik tautan biasa di dalam nav menutup sheet dan mengembalikan fokus ke tombol menu. Klik dengan Ctrl/Cmd/Shift/Alt, atau tombol mouse selain kiri, tidak menutup sheet. |

Tinggi shell `h-dvh` / `min-h-dvh`, `overflow-x-hidden`. Area default yang perlu scroll harus membawa `min-h-0` dan `overflow-y-auto` sendiri.

Landmark: tautan "Lewati ke konten", lalu `<header>`, `<aside>` + `<nav>`, `<main tabindex="-1">`. `<footer>` hanya tampil bila ada `[shellFooter]`. Tanpa `[shellSidebar]`, sidebar dan tombol menu tidak dirender.

## API

| Nama           | Jenis            | Default                      | Keterangan                                                                   |
| -------------- | ---------------- | ---------------------------- | ---------------------------------------------------------------------------- |
| `collapsed`    | `model<boolean>` | status sidebar saat ini      | `true` = sidebar desktop diciutkan ke ikon. Dua arah dengan service sidebar. |
| `mobileOpen`   | `model<boolean>` | `false`                      | `true` = sheet terbuka. Hanya diterapkan saat viewport < 768px.              |
| `skipLabel`    | `input<string>`  | `'Lewati ke konten'`         | Teks tautan skip                                                             |
| `sidebarLabel` | `input<string>`  | `'Navigasi utama'`           | `aria-label` pada `<nav>`                                                    |
| `menuLabel`    | `input<string>`  | `'Buka atau tutup navigasi'` | Nama tombol menu (sr-only)                                                   |

| Slot             | Isi                                                                                                              |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| `[shellHeader]`  | Isi bar atas, di kanan tombol menu. Opsional. Elemen ini bukan `<header>` lagi; landmark `<header>` milik shell. |
| `[shellSidebar]` | Navigasi. Dipakai ulang untuk sidebar desktop dan isi sheet. Opsional.                                           |
| `[shellFooter]`  | Isi bar bawah. Opsional.                                                                                         |
| (default)        | Konten utama, di dalam `<main>`                                                                                  |

## Contoh

```html
<app-responsive-shell [(collapsed)]="collapsed" [(mobileOpen)]="mobileOpen">
  <app-header shellHeader />
  <app-sidebar shellSidebar />

  <div class="flex min-h-0 flex-1 flex-col overflow-y-auto">
    <div class="mx-auto flex w-full max-w-[1880px] flex-1 flex-col p-4 md:px-6">
      <router-outlet />
    </div>
  </div>

  <p shellFooter>Orbit</p>
</app-responsive-shell>
```

Component pemakai meng-import `ResponsiveShellImports` plus komponen yang diproyeksikan. `collapsed` dan `mobileOpen` boleh tidak diikat; shell tetap bisa dibuka-tutup dari tombol menu.

## Catatan

- Contoh hidup: `src/app/layout/app-shell/app-shell.ts`. Menu aplikasi tetap di `AppSidebar`; shell hanya memasang slot itu.
- Status buka/tutup ada di `HlmSidebarService` (`providedIn: 'root'`), termasuk cookie `sidebar_state` (7 hari). Dua `<app-responsive-shell>` di halaman yang sama berbagi status itu.
- Mode sidebar dikunci ke `inset` + collapse ikon. Ubah komponen bila ada shell kedua yang butuh varian lain.
- Test: `responsive-shell.spec.ts`.
