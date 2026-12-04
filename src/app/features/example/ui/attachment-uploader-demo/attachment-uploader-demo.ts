import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { appToast } from '../../../../core/components/app-toast';
import { AttachmentItem, AttachmentUploader } from '../../../../core/components/attachment-uploader';

const SEED_ATTACHMENTS: AttachmentItem[] = [
  {
    id: 'seed-brief',
    name: 'creative-brief.pdf',
    size: 1_450_000,
    uploadedAt: new Date(Date.now() - 12 * 60_000),
    status: 'Verified',
    badges: ['SHA-256 Verified'],
  },
];

@Component({
  selector: 'app-attachment-uploader-demo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, AttachmentUploader],
  template: `
    <app-attachment-uploader
      title="Lampiran proyek"
      securityBadgeText="Pemindaian antivirus aktif"
      [control]="attachments"
      [maxFiles]="5"
      (validationError)="onValidationError($event)"
      (filesChange)="onFilesChange($event)"
    />
    <p class="text-muted-foreground mt-3 text-xs">
      {{ attachments.value.length }} item di control — {{ lastChangeCount() }} terakhir dari
      <code>filesChange</code>.
    </p>
  `,
})
export class AttachmentUploaderDemo {
  protected readonly attachments = new FormControl<AttachmentItem[]>(SEED_ATTACHMENTS, {
    nonNullable: true,
  });
  protected readonly lastChangeCount = signal(SEED_ATTACHMENTS.length);

  protected onValidationError(message: string): void {
    appToast({ type: 'warning', title: 'Lampiran ditolak', description: message });
  }

  protected onFilesChange(items: AttachmentItem[]): void {
    this.lastChangeCount.set(items.length);
  }
}