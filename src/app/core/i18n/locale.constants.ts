import type { AppLocale, LocaleBundleName } from './locale.types';

export const LOCALE_STORAGE_KEY = 'locale';

export const DEFAULT_APP_LOCALE: AppLocale = 'id';

export const SUPPORTED_APP_LOCALES: readonly AppLocale[] = ['en', 'id'] as const;

export const LOCALE_BUNDLES: readonly LocaleBundleName[] = ['core', 'app'] as const;

export const LOCALE_ASSET_BASE = '/locales';
