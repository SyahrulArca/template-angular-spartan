import { appEnv } from '../config/app-env';

export function isBackendAuthStorage(): boolean {
  return appEnv.authStorage === 'backend';
}

export function isFrontendAuthStorage(): boolean {
  return appEnv.authStorage === 'frontend';
}

/**
 * Nama cookie tenant & refresh (mode backend).
 * Cookie httpOnly — frontend tidak bisa baca nilainya; dipakai sebagai flag
 * bahwa backend mengelola tenant + refresh cookie dan recovery lewat `/auth/refresh`.
 */
export function isAuthCookieConfigReady(): boolean {
  return Boolean(appEnv.cookieTenantKey && appEnv.cookieRefreshKey);
}

/** Backend mengirim tenant + refresh sebagai httpOnly cookie dengan nama dari env. */
export function getAuthCookieKeys(): { tenantKey: string; refreshKey: string } | null {
  if (!isAuthCookieConfigReady()) {
    return null;
  }

  return {
    tenantKey: appEnv.cookieTenantKey,
    refreshKey: appEnv.cookieRefreshKey,
  };
}

/** Saat `/auth/me` gagal, coba refresh (aturan beda per mode storage). */
export function shouldRecoverSessionViaRefresh(): boolean {
  if (isBackendAuthStorage()) {
    return isAuthCookieConfigReady();
  }

  return Boolean(readRefreshToken());
}

export function pickAuthTokensFromBody(
  body: unknown,
  accessKey: string,
  refreshKey: string,
): { accessToken?: string; refreshToken?: string } {
  if (!body || typeof body !== 'object') {
    return {};
  }

  const record = body as Record<string, unknown>;
  const accessToken = typeof record[accessKey] === 'string' ? record[accessKey] : undefined;
  const refreshToken = typeof record[refreshKey] === 'string' ? record[refreshKey] : undefined;

  return { accessToken, refreshToken };
}

/** Mode frontend: simpan token dari body login/refresh ke cookie (bukan httpOnly). */
export function persistAuthTokensFromBody(body: unknown): void {
  if (!isFrontendAuthStorage() || typeof document === 'undefined') {
    return;
  }

  const { accessToken, refreshToken } = pickAuthTokensFromBody(
    body,
    appEnv.authResponseAccessKey,
    appEnv.authResponseRefreshKey,
  );

  if (accessToken) {
    writeCookie(appEnv.authAccessCookieName, accessToken);
  }
  if (refreshToken) {
    writeCookie(appEnv.authRefreshCookieName, refreshToken);
  }
}

export function readAccessToken(): string | null {
  if (!isFrontendAuthStorage() || typeof document === 'undefined') {
    return null;
  }

  return readCookie(appEnv.authAccessCookieName);
}

export function readRefreshToken(): string | null {
  if (!isFrontendAuthStorage() || typeof document === 'undefined') {
    return null;
  }

  return readCookie(appEnv.authRefreshCookieName);
}

export function clearFrontendAuthCookies(): void {
  if (typeof document === 'undefined') {
    return;
  }

  eraseCookie(appEnv.authAccessCookieName);
  eraseCookie(appEnv.authRefreshCookieName);
}

function writeCookie(name: string, value: string): void {
  const secure =
    typeof globalThis.location !== 'undefined' && globalThis.location.protocol === 'https:'
      ? '; Secure'
      : '';

  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; SameSite=Lax${secure}`;
}

function readCookie(name: string): string | null {
  const prefix = `${encodeURIComponent(name)}=`;

  for (const part of document.cookie.split(';')) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }

  return null;
}

function eraseCookie(name: string): void {
  document.cookie = `${encodeURIComponent(name)}=; path=/; Max-Age=0`;
}