import { HttpClient } from '@angular/common/http';
import { ChangeDetectionStrategy, Component, inject, model, signal } from '@angular/core';
import { map, Observable } from 'rxjs';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmCardImports } from '@spartan-ng/helm/card';
import { HlmPaginationImports } from '@spartan-ng/helm/pagination';
import { HlmSpinner } from '@spartan-ng/helm/spinner';
import { HlmP } from '@spartan-ng/helm/typography';
import { appAlert } from '../../core/components/app-alert-dialog';
import { appToast, type AppToastLocation } from '../../core/components/app-toast';
import { DatatableFilter } from '../../core/components/datatable-filter/datatable-filter';
import { EmptyData } from '../../core/components/empty-data/empty-data';
import { ImportDataDialogComponent } from '../../core/components/import-data-dialog';
import { AsyncCombobox } from '../../core/components/async-combobox';
import { SearchInput } from '../../core/components/search-input/search-input';
import { ConfirmService } from '../../core/services/confirm';
import { AppPageHeader } from '../../layout/app-page-header/app-page-header';
import { INVOICE_PAGE_SIZES, InvoiceStore } from './data/invoice.store';
import { InvoiceFilterDialog } from './ui/invoice-filter-dialog/invoice-filter-dialog';
import { InvoiceLinesForm } from './ui/invoice-lines-form/invoice-lines-form';
import { AttachmentUploaderDemo } from './ui/attachment-uploader-demo/attachment-uploader-demo';
import { MultiImageUploaderDemo } from './ui/multi-image-uploader-demo/multi-image-uploader-demo';
import { FormAsyncComboboxDemo } from './ui/form-async-combobox-demo/form-async-combobox-demo';
import { FormFileDemo } from './ui/form-file-demo/form-file-demo';
import { FormImageDemo } from './ui/form-image-demo/form-image-demo';
import { InvoiceQuickForm } from './ui/invoice-quick-form/invoice-quick-form';
import { InvoiceTable } from './ui/invoice-table/invoice-table';
import { ToastDemoAction } from './ui/toast-demo-action/toast-demo-action';

/** Minimal user row from DummyJSON `/users/search` (demo async combobox). */
export type DummyJsonUser = {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
};

type DummyJsonUserSearchResponse = {
  users: DummyJsonUser[];
};

const DUMMYJSON_USERS_SEARCH = 'https://dummyjson.com/users/search';

const TOAST_LOCATIONS: AppToastLocation[] = [
  'top-left',
  'top-center',
  'top-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
];

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [InvoiceStore],
  imports: [
    AppPageHeader,
    HlmCardImports,
    HlmButtonImports,
    HlmSpinner,
    HlmP,
    DatatableFilter,
    HlmPaginationImports,
    InvoiceTable,
    InvoiceFilterDialog,
    EmptyData,
    SearchInput,
    AsyncCombobox,
    AttachmentUploaderDemo,
    MultiImageUploaderDemo,
    FormFileDemo,
    FormAsyncComboboxDemo,
    FormImageDemo,
    InvoiceQuickForm,
    InvoiceLinesForm,
    ImportDataDialogComponent,
  ],
  templateUrl: './example.html',
})
export class Example {
  private readonly confirm = inject(ConfirmService);
  private readonly http = inject(HttpClient);
  protected readonly invoices = inject(InvoiceStore);

  protected readonly demoDummyJsonUser = model<DummyJsonUser | null>(null);

  protected readonly loadDummyJsonUsers = (
    keyword: string,
    limit: number,
  ): Observable<DummyJsonUser[]> =>
    this.http
      .get<DummyJsonUserSearchResponse>(DUMMYJSON_USERS_SEARCH, {
        params: { q: keyword, limit: String(limit) },
      })
      .pipe(map((res) => res.users));

  protected readonly dummyJsonUserLabel = (user: DummyJsonUser): string =>
    `${user.firstName} ${user.lastName} (${user.email})`;

  protected readonly dummyJsonUserValue = (user: DummyJsonUser): number => user.id;

  protected readonly importOpen = model(false);
  protected readonly importLoading = signal(false);

  protected readonly onImportDownloadTemplate = (): void => {
    appToast({
      type: 'info',
      title: 'Download template',
      description: 'Sambungkan ke file template atau API export di feature Anda.',
    });
  };

  protected readonly onImportUploaded = async (file: File): Promise<void> => {
    this.importLoading.set(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 600));
      appToast({
        type: 'success',
        title: 'File diterima',
        description: `${file.name} (${Math.round(file.size / 1024)} KB) — belum diproses ke API.`,
      });
      this.importOpen.set(false);
    } finally {
      this.importLoading.set(false);
    }
  };

  protected readonly toastLocations = TOAST_LOCATIONS;
  protected readonly pageSizes = INVOICE_PAGE_SIZES;

  protected showSuccess(): void {
    appToast({
      type: 'success',
      title: 'Item deleted successfully.',
    });
  }

  protected showInfo(): void {
    appToast({
      type: 'info',
      title: 'System is updating new features.',
    });
  }

  protected showWarning(): void {
    appToast({
      type: 'warning',
      title: 'This action cannot be undone.',
    });
  }

  protected showError(): void {
    appToast({
      type: 'error',
      title: 'Operation is irreversible.',
    });
  }

  protected showWithDescription(): void {
    appToast({
      type: 'success',
      title: 'Template is ready',
      description: 'Spartan components are wired and working.',
    });
  }

  protected showWithAction(): void {
    appToast({
      type: 'success',
      title: 'Task will be deleted',
      description: 'You can still undo this action.',
      action: ToastDemoAction,
    });
  }

  protected showAtLocation(location: AppToastLocation): void {
    appToast({
      type: 'info',
      title: `Toast at ${location}`,
      description: 'Position is controlled via the location option.',
      location,
    });
  }

  protected showAlertSuccess(): void {
    appAlert({ type: 'success', title: 'Item deleted successfully.' });
  }

  protected showAlertInfo(): void {
    appAlert({ type: 'info', title: 'System is updating new features.' });
  }

  protected showAlertWarning(): void {
    appAlert({ type: 'warning', title: 'This action cannot be undone.' });
  }

  protected showAlertError(): void {
    appAlert({ type: 'error', title: 'Operation failed.' });
  }

  protected showAlertWithDescription(): void {
    appAlert({
      type: 'success',
      title: 'Template is ready',
      description: 'Spartan alert dialog is wired and working.',
      confirmLabel: 'Got it',
    });
  }

  protected openDefaultConfirm(): void {
    this.confirm
      .open({
        title: 'Simpan perubahan?',
        description: 'Perubahan akan diterapkan ke data lokal.',
      })
      .subscribe((confirmed) => {
        appToast({
          type: confirmed ? 'success' : 'info',
          title: confirmed ? 'Perubahan disimpan.' : 'Dibatalkan.',
        });
      });
  }

  protected openDestructiveConfirm(): void {
    this.confirm
      .open({
        title: 'Hapus item?',
        description: 'Tindakan ini tidak dapat dibatalkan.',
        confirmLabel: 'Hapus',
        variant: 'destructive',
      })
      .subscribe((confirmed) => {
        if (confirmed) {
          appToast({ type: 'success', title: 'Item dihapus.' });
        }
      });
  }
}
