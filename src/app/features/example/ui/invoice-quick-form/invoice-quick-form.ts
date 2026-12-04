import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField } from '../../../../core/components/form-field';
import { appToast } from '../../../../core/components/app-toast';
import { FormShellSingle } from '../../../../core/components/form-shell/form-shell-single';
import type { InvoiceFormValue } from '../../models/invoice.model';

const EMAIL_ERRORS = {
  required: 'Email wajib diisi.',
  email: 'Email wajib diisi dengan format yang benar.',
} as const;

const SUBJECT_ERRORS = {
  required: 'Subject wajib diisi.',
  maxlength: 'Subject wajib diisi (maks. 120 karakter).',
} as const;

@Component({
  selector: 'app-invoice-quick-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormShellSingle, FormField],
  templateUrl: './invoice-quick-form.html',
})
export class InvoiceQuickForm {
  private readonly destroyRef = inject(DestroyRef);

  protected readonly submitting = signal(false);
  protected readonly emailErrors = EMAIL_ERRORS;
  protected readonly subjectErrors = SUBJECT_ERRORS;

  protected readonly form = new FormGroup({
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    subject: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(120)],
    }),
  });

  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue() satisfies InvoiceFormValue;
    this.submitting.set(true);
    // shortcut: fake latency to demo `submitting`; replace with the API call when one exists.
    const timer = setTimeout(() => {
      this.submitting.set(false);
      this.form.reset();
      appToast({ type: 'success', title: 'Draft invoice disimpan', description: value.email });
    }, 600);
    this.destroyRef.onDestroy(() => clearTimeout(timer));
  }
}