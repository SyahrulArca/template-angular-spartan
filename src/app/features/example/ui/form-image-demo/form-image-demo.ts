import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormField } from '../../../../core/components/form-field';

const IMAGE_ERRORS = {
  required: 'Gambar wajib diisi.',
  invalidType: 'Format gambar tidak didukung.',
  maxSize: 'Ukuran file melebihi batas.',
} as const;

@Component({
  selector: 'app-form-image-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, FormField],
  template: `
    <form class="grid gap-6 lg:grid-cols-2" [formGroup]="form">
      <app-form-field
        [control]="form.controls.avatar"
        type="avatar"
        label="Foto profil"
        hint="PNG, JPEG, atau WebP · maks. 2 MB."
        [errorMessages]="imageErrors"
      />

      <app-form-field
        [control]="form.controls.cover"
        type="image"
        label="Gambar sampul"
        placeholder="Unggah gambar sampul"
        hint="Drag & drop atau klik area preview."
        [errorMessages]="imageErrors"
        [fieldProps]="{ maxSizeMb: 2 }"
      />
    </form>
  `,
})
export class FormImageDemo {
  protected readonly imageErrors = IMAGE_ERRORS;

  protected readonly form = new FormGroup({
    avatar: new FormControl<File | string | null>(null),
    cover: new FormControl<File | string | null>(
      'https://picsum.photos/seed/Spartan-orbit/640/360',
    ),
  });
}
