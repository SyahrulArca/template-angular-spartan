# Environment (`.env`)

Konfigurasi lokal dan build memakai file **`.env`** di root project. Acuan salinan: [`.env.example`](../../.env.example). Production: [`.env.production`](../../.env.production).

## Sebelum mulai develop

- [ ] Copy `.env.example` → `.env` (jika belum ada).
- [ ] Semua variabel yang dibaca Angular **wajib** prefix `NG_APP_` — tanpa prefix, nilai tidak masuk ke `import.meta.env` / `appEnv`.
- [ ] Setelah mengubah `.env`, **restart** `ng serve` (nilai di-inject saat build/dev server start).

Nilai runtime dibaca di [`src/app/core/config/app-env.ts`](../../src/app/core/config/app-env.ts).

---

## Variabel umum (wajib disesuaikan)

| Variabel | Wajib? | Contoh | Keterangan |
| -------- | ------ | ------ | ---------- |
| `NG_APP_ENV` | Disarankan | `development` | Label environment (bukan switch Angular built-in). |
| `NG_APP_NAME` | Disarankan | `Spartan Template` | Nama tampil di UI (login, sidebar). |
| `NG_APP_API_URL` | **Ya** | `http://localhost:3000/api` | Base URL API; tanpa trailing slash. |
| `NG_APP_ENABLE_DEBUG` | Opsional | `true` | `true` / `1` mengaktifkan flag debug di `appEnv.enableDebug`. |
| `NG_APP_USE_SSO` | Opsional | `false` | `true` → guard/login redirect ke SSO, bukan form lokal. |
| `NG_APP_REDIRECT_SSO` | Jika SSO | `https://sso.example.com/login` | URL entry SSO; **harus terisi** jika `NG_APP_USE_SSO=true` dan ingin redirect SSO benar-benar jalan. |

---

## Auth & cookie — **baca ini**

Mode auth dipilih dengan **satu** switch utama. Jangan campur asumsi backend dan frontend di API yang sama tanpa sengaja.

### Switch utama

| Variabel | Wajib? | Default (jika kosong) | Nilai |
| -------- | ------ | --------------------- | ----- |
| **`NG_APP_AUTH_STORAGE`** | **Ya (eksplisit di `.env`)** | `backend` | `backend` \| `frontend` |

| Mode | Siapa yang set cookie/token | Request ke API |
| ---- | --------------------------- | -------------- |
| **`backend`** (disarankan prod) | Backend lewat `Set-Cookie` **httpOnly** | Browser kirim cookie (`withCredentials: true`) |
| **`frontend`** | Frontend dari **body** login/refresh → cookie JS | Header `Authorization: Bearer` (+ credentials default tetap `true`) |

> **Penting:** Mode `frontend` cookie **bukan** httpOnly (harus bisa dibaca interceptor). Lebih rentan XSS; untuk production utamakan `backend` jika API mendukung.

Implementasi: [`src/app/core/auth/`](../../src/app/core/auth/), ringkasannya di [`src/app/core/auth/how-to-use.md`](../../src/app/core/auth/how-to-use.md).

---

### Checklist `.env` — mode `backend` (default)

Gunakan ketika API mengatur session lewat `Set-Cookie` dan CORS `Allow-Credentials`.

- [ ] `NG_APP_AUTH_STORAGE=backend`
- [ ] `NG_APP_API_URL` menunjuk ke API yang sudah set cookie login/refresh/logout
- [ ] **`NG_APP_COOKIE_TENANT_KEY`** dan **`NG_APP_COOKIE_REFRESH_KEY`** — isi **keduanya** jika bootstrap perlu fallback `POST /auth/refresh` saat `GET /auth/me` gagal (skenario multitenant). Kosongkan **keduanya** jika tidak ingin fallback itu.
- [ ] Variabel mode `frontend` di bawah **boleh dibiarkan** (default di kode); tidak dipakai selama `AUTH_STORAGE=backend`.

Contoh minimal:

```env
NG_APP_AUTH_STORAGE=backend
NG_APP_COOKIE_TENANT_KEY=tenant_key
NG_APP_COOKIE_REFRESH_KEY=refresh_key
```

Backend checklist (di luar Angular): httpOnly cookie, CORS credentials + origin spesifik, path auth di [`auth.constants.ts`](../../src/app/core/auth/auth.constants.ts).

---

### Checklist `.env` — mode `frontend`

Gunakan ketika API mengembalikan token di **JSON** (login & refresh), bukan `Set-Cookie` httpOnly untuk access token.

- [ ] `NG_APP_AUTH_STORAGE=frontend`
- [ ] **`NG_APP_AUTH_RESPONSE_ACCESS_KEY`** — nama field access token di body (default `accessToken`). **Sesuaikan dengan kontrak API.**
- [ ] **`NG_APP_AUTH_RESPONSE_REFRESH_KEY`** — nama field refresh di body (default `refreshToken`). **Sesuaikan** jika API pakai nama lain; wajib konsisten di login **dan** refresh.
- [ ] **`NG_APP_AUTH_ACCESS_COOKIE_NAME`** — nama cookie untuk menyimpan access (default `access_token`).
- [ ] **`NG_APP_AUTH_REFRESH_COOKIE_NAME`** — nama cookie refresh (default `refresh_token`).
- [ ] Kosongkan **`NG_APP_COOKIE_TENANT_KEY`** dan **`NG_APP_COOKIE_REFRESH_KEY`** jika tidak memakai flag bootstrap mode backend (opsional, hindari bingung).

Contoh (sesuaikan key JSON dengan API kamu):

```env
NG_APP_AUTH_STORAGE=frontend
NG_APP_AUTH_ACCESS_COOKIE_NAME=access_token
NG_APP_AUTH_REFRESH_COOKIE_NAME=refresh_token
NG_APP_AUTH_RESPONSE_ACCESS_KEY=accessToken
NG_APP_AUTH_RESPONSE_REFRESH_KEY=refreshToken
NG_APP_COOKIE_TENANT_KEY=
NG_APP_COOKIE_REFRESH_KEY=
```

**Batasan v1 (sengaja sederhana):** `POST /auth/refresh` masih tanpa body khusus; recovery mengandalkan refresh cookie + response body baru. Jika API minta refresh token di body/header khusus, perluas di iterasi berikutnya.

---

## Kontrak API — mode `frontend` (request & response)

Path relatif di bawah ini digabung dengan `NG_APP_API_URL` (mis. `http://localhost:3000/api` + `/auth/login`). Path bisa diubah di [`auth.constants.ts`](../../src/app/core/auth/auth.constants.ts) jika backend memakai URL lain.

### Ringkasan alur

```mermaid
sequenceDiagram
  participant UI as Angular
  participant API as Backend API

  UI->>API: POST /auth/login (email, password)
  API-->>UI: 2xx + JSON (accessToken, refreshToken)
  Note over UI: Simpan token ke cookie (nama dari .env)

  UI->>API: GET /auth/me (Authorization Bearer access)
  API-->>UI: 2xx + JSON user (id, email, name)

  UI->>API: GET /tasks (Authorization Bearer access)
  API-->>UI: 401
  UI->>API: POST /auth/refresh (tanpa body, tanpa Bearer)
  API-->>UI: 2xx + JSON token baru
  UI->>API: GET /tasks (retry, Bearer access baru)
```

### Mapping field JSON ↔ `.env`

Frontend hanya membaca token dari **objek JSON satu tingkat** (root). Nested (`data.accessToken`) **belum** didukung v1.

| Isi response login / refresh | Env yang mengatur nama field |
| ---------------------------- | ---------------------------- |
| Access token (string) | `NG_APP_AUTH_RESPONSE_ACCESS_KEY` (default `accessToken`) |
| Refresh token (string, opsional) | `NG_APP_AUTH_RESPONSE_REFRESH_KEY` (default `refreshToken`) |

Jika API memakai `access_token` / `refresh_token` di JSON:

```env
NG_APP_AUTH_RESPONSE_ACCESS_KEY=access_token
NG_APP_AUTH_RESPONSE_REFRESH_KEY=refresh_token
```

---

### `POST {base}/auth/login`

Dipanggil dari form login (`AuthService.login`). **Tidak** mengirim `Authorization`.

**Request body** (tipe `LoginCredentials`):

```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

| Aspek | Ekspektasi |
| ----- | ---------- |
| HTTP sukses | `200`–`299` |
| HTTP gagal | `4xx` / `5xx` → UI login menampilkan pesan generik *Invalid email or password.* |
| Response body sukses | Objek JSON; minimal **satu** field string access (nama = env di atas) |

**Contoh body sukses (default key):**

```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "8f3c2b1a-refresh-opaque-token"
}
```

| Field | Wajib? | Tipe | Perilaku di frontend |
| ----- | ------ | ---- | -------------------- |
| `accessToken` (atau key env) | **Ya** | `string` | Disimpan ke cookie `NG_APP_AUTH_ACCESS_COOKIE_NAME`; dipakai sebagai Bearer |
| `refreshToken` (atau key env) | Disarankan | `string` | Disimpan ke cookie refresh; dipakai hanya sebagai **flag** bootstrap (ada/tidak) — **belum** dikirim ke API di v1 |

Field lain di JSON (mis. `user`, `expiresIn`) **diabaikan** oleh template saat ini; profil user diambil lewat `/auth/me`.

---

### `GET {base}/auth/me`

Dipanggil saat app boot, setelah login (opsional retry), dan setelah refresh. Di mode `frontend` request memakai header:

```http
Authorization: Bearer <access token dari cookie>
```

**Response sukses** harus cocok dengan tipe `AuthUser` di [`auth.types.ts`](../../src/app/core/auth/auth.types.ts):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "email": "user@example.com",
  "name": "User Name"
}
```

| Field | Wajib? | Tipe | Keterangan |
| ----- | ------ | ---- | ---------- |
| `id` | **Ya** | `string` | Identifier user |
| `email` | **Ya** | `string` | |
| `name` | **Ya** | `string` | Tampilan UI / session |

| HTTP | Perilaku frontend |
| ---- | ----------------- |
| `2xx` | `markAuthenticated(user)` — guard menganggap sudah login |
| `401` / error | Bootstrap: coba `POST /auth/refresh` jika refresh cookie ada; kalau tetap gagal → session dibersihkan |

Jika backend memakai bentuk lain (mis. `fullName` bukan `name`), sesuaikan **`AuthUser`** dan mapping di kode — template tidak punya env untuk rename field profil.

---

### `POST {base}/auth/refresh`

Dipanggil saat bootstrap gagal `/auth/me` (jika ada refresh cookie) dan saat request API dapat `401` (`authInterceptor`).

| Aspek | Yang **benar-benar** dikirim template (v1) |
| ----- | -------------------------------------------- |
| Method | `POST` |
| Body | `null` (kosong) |
| `Authorization` | **Tidak** ada (`skipAuth`) |
| Refresh token dari cookie | **Tidak** dikirim ke API |

**Response sukses** — **bentuk sama seperti login**: objek JSON dengan field access (dan disarankan refresh) string di root:

```json
{
  "accessToken": "eyJ-new-access...",
  "refreshToken": "8f3c2b1a-new-refresh..."
}
```

Frontend menimpa cookie access/refresh dari body lalu mengulang request yang gagal.

> **Penting untuk integrasi backend:** Karena permintaan refresh **belum** membawa refresh token, endpoint `/auth/refresh` harus bisa memvalidasi sesi tanpa itu **atau** refresh hanya akan berhasil setelah penyesuaian template/backend (mis. kirim refresh di body) di iterasi berikutnya. Untuk pengembangan awal, banyak tim membuat refresh menerima **`Authorization: Bearer <refreshToken>`** — itu **belum** diimplementasi di template; dokumentasikan di backlog jika API kamu membutuhkannya.

---

### `POST {base}/auth/logout`

Dipanggil dari `AuthService.logout`. Bisa membawa `Authorization: Bearer <access>` jika access cookie masih ada.

| Aspek | Ekspektasi |
| ----- | ---------- |
| HTTP sukses | `2xx` (body boleh kosong) |
| Setelah sukses | Frontend menghapus cookie access & refresh lokal |

Backend boleh mencabut refresh di server; template tidak bergantung pada body logout.

---

### Endpoint data (contoh `GET /tasks`, dll.)

| Aspek | Ekspektasi mode `frontend` |
| ----- | -------------------------- |
| Auth | `Authorization: Bearer <access token>` |
| `401 Unauthorized` | Satu kali percobaan `POST /auth/refresh` lalu **retry** request yang sama |
| Refresh gagal | Session di-clear, cookie dihapus, error diteruskan ke caller |

**CORS (API beda origin):** izinkan origin SPA dan header `Authorization`. `withCredentials` default `true`; pastikan CORS backend konsisten (credentials + allowed headers).

---

### Checklist kompatibilitas backend (mode `frontend`)

- [ ] Login `POST /auth/login` → `2xx` + JSON root dengan access token (string) + ideally refresh token (string).
- [ ] Nama field token selaras dengan `NG_APP_AUTH_RESPONSE_*` di `.env`.
- [ ] `GET /auth/me` → `2xx` + `{ id, email, name }` saat Bearer access valid.
- [ ] API terproteksi menerima Bearer access; `401` memicu alur refresh di frontend.
- [ ] `POST /auth/refresh` → `2xx` + JSON token (bentuk sama login), atau rencanakan penyesuaian jika API wajib refresh token di body/header.
- [ ] `POST /auth/logout` → `2xx` (opsional revoke server-side).

---

## Ringkas semua key auth di `.env`

| Variabel | Mode `backend` | Mode `frontend` |
| -------- | -------------- | --------------- |
| `NG_APP_AUTH_STORAGE` | `backend` | `frontend` |
| `NG_APP_AUTH_ACCESS_COOKIE_NAME` | Tidak dipakai | Set di `.env` (atau default) |
| `NG_APP_AUTH_REFRESH_COOKIE_NAME` | Tidak dipakai | Set di `.env` (atau default) |
| `NG_APP_AUTH_RESPONSE_ACCESS_KEY` | Tidak dipakai | **Wajib sesuaikan API** |
| `NG_APP_AUTH_RESPONSE_REFRESH_KEY` | Tidak dipakai | **Wajib sesuaikan API** |
| `NG_APP_COOKIE_TENANT_KEY` | Opsional (pasangan refresh bootstrap) | Kosongkan |
| `NG_APP_COOKIE_REFRESH_KEY` | Opsional (pasangan di atas) | Kosongkan |

---

## SSO + auth storage

Keduanya orthogonal:

- `NG_APP_USE_SSO` / `NG_APP_REDIRECT_SSO` → **cara masuk** (form lokal vs redirect halaman SSO).
- `NG_APP_AUTH_STORAGE` → **cara token/cookie** setelah login (backend vs frontend).

Saat SSO eksternal yang mengatur cookie sendiri, biasanya tetap **`NG_APP_AUTH_STORAGE=backend`** dan session divalidasi lewat `/auth/me`.

Alur guard: [algorithm/guard.md](../algorithm/guard.md).

---

## Deploy / production

- File [`.env.production`](../../.env.production) dipakai untuk build production (sesuai setup `@ngx-env/builder`).
- Pastikan **`NG_APP_AUTH_STORAGE`** dan pasangan key auth ikut diset di pipeline/secret deploy, tidak hanya di `.env` lokal.
- Jangan commit secret nyata; `.env` lokal biasanya di-ignore git.

Deploy umum: [deployment/suggest-deployment.md](../deployment/suggest-deployment.md).

---

## Lihat juga

- [api/api-service.md](../api/api-service.md) — HTTP + auth
- [architecture/design-patterns.md](../architecture/design-patterns.md) — interceptor & facade auth
- [development/create-page.md](./create-page.md) — menambah halaman