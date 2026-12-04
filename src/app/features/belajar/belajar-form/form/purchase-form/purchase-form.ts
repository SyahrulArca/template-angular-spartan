import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  output,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { FormField } from '../../../../../core/components/form-field';
import { FormShellSingle } from '../../../../../core/components/form-shell/form-shell-single';
import type { IPurchaseForm } from '../../interface/form';
import operationalUnit from '../../meta/operational-unit.json';
import purchaseType from '../../meta/purchase-type.json';

type PurchaseFormControls = {
  [K in Exclude<keyof IPurchaseForm, 'grandTotal'>]: FormControl<IPurchaseForm[K]>;
} & {
  grandTotal: FormControl<number | null>;
};

@Component({
  selector: 'app-purchase-form',
  imports: [ReactiveFormsModule, FormShellSingle, FormField],
  templateUrl: './purchase-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PurchaseForm {
  private readonly DestroyRef = inject(DestroyRef);
  readonly submitted = output<IPurchaseForm>();
  protected readonly submitting = signal(false);

  /** setup options for form fields */
  readonly purchaseType = purchaseType;
  readonly operationalUnit = operationalUnit;

  /** initialize form group */
  protected readonly form = new FormGroup<PurchaseFormControls>({
    purchaseType: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    purchaseDate: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    operationalUnit: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    grandTotal: new FormControl<number | null>(null, {
      validators: [Validators.required, Validators.min(0)],
    }),
  });

  /** submit form */
  protected submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);

    const raw = this.form.getRawValue();
    this.submitted.emit({
      ...raw,
      grandTotal: raw.grandTotal ?? 0,
    });

    const timer = setTimeout(() => {
      /** reset form */
      this.form.reset();

      /** stop submitting */
      this.submitting.set(false);
    }, 600);
    this.DestroyRef.onDestroy(() => clearTimeout(timer));
  }
}
