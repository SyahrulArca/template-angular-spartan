# ApiService & Auth — HTTP + session

Dua modul terpisah dengan tanggung jawab jelas:

| Modul | Path | Peran |
| ----- | ---- | ----- |
| **ApiService** | `core/services/api` | HTTP transport (axios-like) |
| **Auth** | `core/auth` | Session state, login/logout, guards, 401 refresh |

Quick reference:

- [`core/services/api/how-to-use.md`](../../src/app/core/services/api/how-to-use.md)
- [`core/auth/how-to-use.md`](../../src/app/core/auth/how-to-use.md)
- [development/environment.md](../development/environment.md) — **`.env` + kontrak API mode `frontend`**

---

## Prinsip auth: dua mode (`NG_APP_AUTH_STORAGE`)

| | `backend` (default) | `frontend` |
| --- | ------------------- | ---------- |
| Sumber token | `Set-Cookie` **httpOnly** dari API | Body JSON login/refresh → cookie JS |
| Request terproteksi | Cookie otomatis (`withCredentials: true`) | `Authorization: Bearer` + credentials default |
| Siapa tulis cookie | Backend | `AuthService` + `auth-cookie.util` |

Token auth **tidak** disimpan di `localStorage`. Mode `frontend` tetap pakai cookie (bukan httpOnly) agar interceptor bisa membaca access token.

| Layer | Peran |
| ----- | ----- |
| `apiInterceptor` | Default `withCredentials: true` |
| `authRequestInterceptor` | Hanya mode `frontend`: Bearer dari access cookie |
| `authInterceptor` | `401` → `AuthService.refreshSession()` → retry request |
| `AuthSessionService` | Signals: `isAuthenticated`, `currentUser`, `sessionReady` |
| `AuthService` | Facade: `login`, `logout`, `bootstrapSession`, `refreshSession` |

Mode `backend`: backend juga yang set/hapus cookie di login/refresh/logout. Mode `frontend`: backend mengembalikan token di JSON; template menulis/hapus cookie lokal.

---

## Setup (`app.config.ts`)

```typescript
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { apiInterceptor } from './core/services/api';
import { authInterceptor, authRequestInterceptor } from './core/auth';

provideHttpClient(withInterceptors([apiInterceptor, authRequestInterceptor, authInterceptor])),
```

Urutan: credentials → Bearer (jika `frontend`) → penanganan 401.

---

## Struktur folder

```
core/
├── auth/
│   ├── auth-session.service.ts      ← state (signals)
│   ├── auth.service.ts              ← login, logout, refresh, bootstrap
│   ├── auth.interceptor.ts          ← 401 handling
│   ├── auth-request.interceptor.ts  ← Bearer (mode frontend)
│   ├── auth-cookie.util.ts          ← cookie JS + flag mode backend
│   ├── auth.guard.ts
│   ├── auth.constants.ts
│   ├── auth.types.ts
│   └── index.ts
└── services/
    └── api/
        ├── api.service.ts
        ├── api.interceptor.ts
        └── index.ts
```

---

## Penggunaan

### Feature data API

```typescript
// features/tasks/apis/task.api.ts
@Injectable({ providedIn: 'root' })
export class TaskApi {
  private readonly api = inject(ApiService);
  list() { return this.api.get<Task[]>('/tasks'); }
}
```

Jangan set header `Authorization` manual di feature — tanggung jawab interceptor + mode env.

### Auth

```typescript
import { AuthService } from '../../core/auth';

const auth = inject(AuthService);

auth.login({ email, password }).subscribe(() => router.navigate(['/dashboard']));
auth.logout().subscribe(() => router.navigate(['/login']));
auth.bootstrapSession().subscribe(); // sudah dipanggil dari app initializer
```

### Route guard

```typescript
import { authGuard } from './core/auth';

{ path: 'dashboard', canActivate: [authGuard], ... }
```

Algoritma guard: [algorithm/guard.md](../algorithm/guard.md).

---

## Environment

Variabel wajib dan checklist per mode: [development/environment.md](../development/environment.md).

Contoh minimal:

```env
NG_APP_API_URL=http://localhost:3000/api
NG_APP_AUTH_STORAGE=backend
```

Path endpoint auth (`/auth/login`, `/auth/refresh`, dll.) di [`auth.constants.ts`](../../src/app/core/auth/auth.constants.ts).

---

## Backend checklist

### Mode `backend`

- [ ] Login / refresh: `Set-Cookie` httpOnly (+ `Secure` di prod)
- [ ] Logout: hapus cookie session
- [ ] CORS: `Allow-Credentials: true` + origin spesifik
- [ ] `GET /auth/me` untuk bootstrap & profil user
- [ ] (Opsional bootstrap) pasangan `NG_APP_COOKIE_TENANT_KEY` + `NG_APP_COOKIE_REFRESH_KEY` di `.env` frontend

### Mode `frontend`

- [ ] Login & refresh: `2xx` + JSON root dengan field token (nama = `NG_APP_AUTH_RESPONSE_*`)
- [ ] `GET /auth/me` dengan Bearer access valid → `{ id, email, name }`
- [ ] API terproteksi terima Bearer; `401` memicu refresh di template
- [ ] CORS mengizinkan header `Authorization`
- [ ] Baca batasan v1 `POST /auth/refresh` di [environment.md](../development/environment.md)

---

## Referensi

- [development/environment.md](../development/environment.md)
- [development/create-page.md](../development/create-page.md)
- [structure-folder.md](../architecture/structure-folder.md)
- [algorithm/guard.md](../algorithm/guard.md)