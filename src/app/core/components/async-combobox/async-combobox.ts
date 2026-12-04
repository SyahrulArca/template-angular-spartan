import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  forwardRef,
  input,
  model,
  numberAttribute,
  signal,
} from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { HlmAutocompleteImports } from '@spartan-ng/helm/autocomplete';
import { HlmFieldImports } from '@spartan-ng/helm/field';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import {
  catchError,
  debounce,
  distinctUntilChanged,
  finalize,
  Observable,
  of,
  switchMap,
  tap,
  timer,
} from 'rxjs';

let nextInputId = 0;

/** Maks. opsi di dropdown; `loadOptions` tetap menerima `limit` yang sama. */
export const ASYNC_COMBOBOX_OPTIONS_LIMIT = 10;

@Component({
  selector: 'app-async-combobox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [HlmAutocompleteImports, HlmFieldImports, HlmSpinner],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => AsyncCombobox),
      multi: true,
    },
  ],
  templateUrl: './async-combobox.html',
})
export class AsyncCombobox<T> implements ControlValueAccessor {
  readonly label = input<string>();
  readonly isRequired = input(false, { transform: booleanAttribute });
  readonly placeholder = input('Search...');
  readonly value = model<T | null>(null);
  readonly loadOptions = input.required<(keyword: string, limit: number) => Observable<T[]>>();
  readonly getOptionLabel = input.required<(option: T) => string>();
  readonly getOptionValue = input.required<(option: T) => unknown>();
  readonly debounceMs = input(300, { transform: numberAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly clearable = input(true, { transform: booleanAttribute });
  readonly minSearchLength = input(0, { transform: numberAttribute });
  readonly emptyText = input('No results found');
  readonly loadingText = input('Loading...');
  readonly errorText = input('Unable to load options');
  readonly ariaDescribedby = input<string | null>(null);
  readonly ariaInvalid = input<boolean | undefined>(undefined);
  readonly ariaRequired = input<string | null>(null);

  readonly inputId = input<string>('');
  private readonly fallbackInputId = `app-async-combobox-${++nextInputId}`;
  protected readonly resolvedInputId = computed(() => this.inputId() || this.fallbackInputId);
  protected readonly search = model('');
  protected readonly options = signal<T[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal(false);
  protected readonly showEmpty = signal(false);
  protected readonly isDisabled = computed(() => this.disabled() || this.cvaDisabled());

  private onChange: (value: T | null) => void = () => {};
  private onTouched: () => void = () => {};
  private cvaDisabled = signal(false);
  private lastEmittedKey: unknown | null = undefined;

  protected readonly itemToString = (item: T | null): string =>
    item == null ? '' : this.getOptionLabel()(item);

  protected readonly isItemEqualToValue = (item: T, selected: T | null | undefined): boolean => {
    if (selected == null) return false;
    return this.getOptionValue()(item) === this.getOptionValue()(selected);
  };

  constructor() {
    toObservable(this.search)
      .pipe(
        debounce(() => timer(this.debounceMs())),
        distinctUntilChanged(),
        switchMap((raw) => this.runSearch(raw)),
        takeUntilDestroyed(),
      )
      .subscribe((items) => this.options.set(items.slice(0, ASYNC_COMBOBOX_OPTIONS_LIMIT)));
  }

  private runSearch(raw: string): Observable<T[]> {
    const trimmed = raw.trim();

    if (raw.length > 0 && trimmed.length === 0) {
      return this.abortSearch();
    }
    if (this.isDisabled()) {
      return this.abortSearch();
    }
    if (trimmed.length < this.minSearchLength()) {
      return this.abortSearch();
    }
    if (trimmed === '' && this.value() == null) {
      return this.abortSearch();
    }

    this.loading.set(true);
    this.error.set(false);
    this.showEmpty.set(false);

    return this.loadOptions()(trimmed, ASYNC_COMBOBOX_OPTIONS_LIMIT).pipe(
      tap((items) => this.showEmpty.set(items.length === 0)),
      catchError(() => {
        this.error.set(true);
        this.showEmpty.set(false);
        return of([] as T[]);
      }),
      finalize(() => this.loading.set(false)),
    );
  }

  private abortSearch(): Observable<T[]> {
    this.loading.set(false);
    this.error.set(false);
    this.showEmpty.set(false);
    return of([] as T[]);
  }

  protected optionKey(option: T): unknown {
    return this.getOptionValue()(option);
  }

  protected onValuePicked(): void {
    const v = this.value();
    const key = v == null ? null : this.getOptionValue()(v);
    if (key === this.lastEmittedKey) return;
    this.lastEmittedKey = key;
    this.onChange(v);
    this.onTouched();
  }

  protected onBlur(): void {
    this.onTouched();
  }

  writeValue(value: T | null): void {
    this.value.set(value);
    this.lastEmittedKey = value == null ? null : this.getOptionValue()(value);
  }

  registerOnChange(fn: (value: T | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.cvaDisabled.set(isDisabled);
    if (isDisabled) {
      this.loading.set(false);
      this.error.set(false);
    }
  }
}