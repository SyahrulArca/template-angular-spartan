export type { AppLocale, LocaleBundleName, LocaleMessages } from './locale.types';
export {
  DEFAULT_APP_LOCALE,
  LOCALE_ASSET_BASE,
  LOCALE_BUNDLES,
  LOCALE_STORAGE_KEY,
  SUPPORTED_APP_LOCALES,
} from './locale.constants';
export { LocalePipe } from './locale.pipe';
export { LocaleService, provideLocale } from './locale.service';
