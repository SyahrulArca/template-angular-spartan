import { HttpClient } from '@angular/common/http';
import { isPlatformBrowser } from '@angular/common';
import {
  EnvironmentProviders,
  Injectable,
  PLATFORM_ID,
  inject,
  makeEnvironmentProviders,
  provideAppInitializer,
  signal,
} from '@angular/core';
import { firstValueFrom, forkJoin } from 'rxjs';

import {
  DEFAULT_APP_LOCALE,
  LOCALE_ASSET_BASE,
  LOCALE_BUNDLES,
  LOCALE_STORAGE_KEY,
  SUPPORTED_APP_LOCALES,
} from './locale.constants';
import type { AppLocale, LocaleMessages } from './locale.types';

function messageByPath(messages: LocaleMessages, key: string): string | undefined {
  const parts = key.split('.');
  let current: unknown = messages;

  for (const part of parts) {
    if (current === null || typeof current !== 'object' || !(part in (current as object))) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }

  return typeof current === 'string' ? current : undefined;
}

function mergeBundles(...bundles: LocaleMessages[]): LocaleMessages {
  return Object.assign({}, ...bundles);
}

@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly http = inject(HttpClient);
  private readonly platformId = inject(PLATFORM_ID);

  private readonly _locale = signal<AppLocale>(DEFAULT_APP_LOCALE);
  private readonly _ready = signal(false);
  private readonly _messages = signal<LocaleMessages>({});

  readonly locale = this._locale.asReadonly();
  readonly ready = this._ready.asReadonly();

  init(): Promise<void> {
    const initial = this.resolveInitialLocale();
    return this.loadLocale(initial);
  }

  async setLocale(locale: AppLocale): Promise<void> {
    if (!SUPPORTED_APP_LOCALES.includes(locale)) {
      return;
    }
    await this.loadLocale(locale);
  }

  t(key: string, fallback?: string): string {
    return messageByPath(this._messages(), key) ?? fallback ?? key;
  }

  private resolveInitialLocale(): AppLocale {
    if (!isPlatformBrowser(this.platformId)) {
      return DEFAULT_APP_LOCALE;
    }

    const stored = localStorage.getItem(LOCALE_STORAGE_KEY);
    if (stored && SUPPORTED_APP_LOCALES.includes(stored as AppLocale)) {
      return stored as AppLocale;
    }

    const lang = typeof navigator !== 'undefined' ? navigator.language.toLowerCase() : '';
    if (lang.startsWith('id')) {
      return 'id';
    }
    if (lang.startsWith('en')) {
      return 'en';
    }

    return DEFAULT_APP_LOCALE;
  }

  private async loadLocale(locale: AppLocale): Promise<void> {
    const requests = LOCALE_BUNDLES.map((name) =>
      this.http.get<LocaleMessages>(`${LOCALE_ASSET_BASE}/${locale}/${name}.json`),
    );

    const bundles = await firstValueFrom(forkJoin(requests));
    this._messages.set(mergeBundles(...bundles));
    this._locale.set(locale);
    this._ready.set(true);

    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem(LOCALE_STORAGE_KEY, locale);
      document.documentElement.lang = locale;
    }
  }
}

export function provideLocale(): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideAppInitializer(() => {
      const locale = inject(LocaleService);
      return locale.init();
    }),
  ]);
}
