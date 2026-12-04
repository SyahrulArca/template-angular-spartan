import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { map, Observable } from 'rxjs';
import { FormField } from '../../../../core/components/form-field';

type DummyJsonUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

type DummyJsonUserSearchResponse = {
  users: DummyJsonUser[];
};

const DUMMYJSON_USERS_SEARCH = 'https://dummyjson.com/users/search';

@Component({
  selector: 'app-form-async-combobox-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormField],
  template: `
    <form class="max-w-md space-y-4" [formGroup]="form">
      <app-form-field
        [control]="form.controls.user"
        type="asyncCombobox"
        label="User"
        [isRequired]="true"
        placeholder="Cari nama, mis. john…"
        hint="Minimal 3 karakter · DummyJSON search."
        [errorMessages]="userErrors"
        [fieldProps]="asyncComboboxProps"
      />
    </form>
    @if (form.controls.user.value; as user) {
      <p class="text-muted-foreground text-sm">
        Terpilih:
        <span class="text-foreground font-medium">{{ user.firstName }} {{ user.lastName }}</span>
        (id {{ user.id }})
      </p>
    }
  `,
})
export class FormAsyncComboboxDemo {
  private readonly http = inject(HttpClient);

  constructor() {
    const cdr = inject(ChangeDetectorRef);
    this.form.controls.user.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => cdr.markForCheck());
  }

  protected readonly userErrors = {
    required: 'User wajib dipilih.',
  } as const;

  protected readonly form = new FormGroup({
    user: new FormControl<DummyJsonUser | null>(null, Validators.required),
  });

  protected readonly asyncComboboxProps = {
    loadOptions: (keyword: string, limit: number): Observable<DummyJsonUser[]> =>
      this.http
        .get<DummyJsonUserSearchResponse>(DUMMYJSON_USERS_SEARCH, {
          params: { q: keyword, limit: String(limit) },
        })
        .pipe(map((res) => res.users)),
    getOptionLabel: (user: DummyJsonUser) =>
      `${user.firstName} ${user.lastName} (${user.email})`,
    getOptionValue: (user: DummyJsonUser) => user.id,
    minSearchLength: 3,
    debounceMs: 300,
  };

}