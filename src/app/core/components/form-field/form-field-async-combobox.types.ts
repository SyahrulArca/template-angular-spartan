import { Observable } from 'rxjs';

/** Callback wajib lewat `fieldProps` pada `type="asyncCombobox"`. */
export interface AsyncComboboxFieldProps {
  loadOptions: (keyword: string, limit: number) => Observable<unknown[]>;
  getOptionLabel: (option: unknown) => string;
  getOptionValue: (option: unknown) => unknown;
  debounceMs?: number;
  minSearchLength?: number;
  clearable?: boolean;
  emptyText?: string;
  loadingText?: string;
  errorText?: string;
}

export function asyncComboboxPropsFromField(
  raw: Record<string, unknown>,
): AsyncComboboxFieldProps | null {
  const { loadOptions, getOptionLabel, getOptionValue } = raw;
  if (
    typeof loadOptions !== 'function' ||
    typeof getOptionLabel !== 'function' ||
    typeof getOptionValue !== 'function'
  ) {
    return null;
  }
  return {
    loadOptions: loadOptions as AsyncComboboxFieldProps['loadOptions'],
    getOptionLabel: getOptionLabel as AsyncComboboxFieldProps['getOptionLabel'],
    getOptionValue: getOptionValue as AsyncComboboxFieldProps['getOptionValue'],
    debounceMs: raw['debounceMs'] as number | undefined,
    minSearchLength: raw['minSearchLength'] as number | undefined,
    clearable: raw['clearable'] as boolean | undefined,
    emptyText: raw['emptyText'] as string | undefined,
    loadingText: raw['loadingText'] as string | undefined,
    errorText: raw['errorText'] as string | undefined,
  };
}