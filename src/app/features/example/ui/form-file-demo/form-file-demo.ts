import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../../../core/components/form-field';

const FILE_ERRORS = {
  fileType: 'Tipe file tidak didukung.',
  maxSize: 'Ukuran file melebihi batas.',
} as const;

@Component({
  selector: 'app-form-file-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormField],
  template: `
    <form class="max-w-lg" [formGroup]="form">
      <app-form-field
        [control]="form.controls.attachment"
        type="file"
        label="Lampiran"
        hint="Satu file · PDF atau Excel · maks. 10 MB."
        [errorMessages]="fileErrors"
        [fieldProps]="{
          allowedExtensions: ['.pdf', '.xlsx', '.xls'],
          maxSizeMb: 10,
        }"
      />
    </form>
  `,
})
export class FormFileDemo {
  protected readonly fileErrors = FILE_ERRORS;

  protected readonly form = new FormGroup({
    attachment: new FormControl<File | null>(null),
  });
}