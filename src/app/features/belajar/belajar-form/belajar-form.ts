import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { HlmP } from '@spartan-ng/helm/typography';
import { appToast } from '../../../core/components/app-toast';
import { DisplayField } from '../../../core/components/display-field';
import { EmptyData } from '../../../core/components/empty-data/empty-data';
import { DateUtil } from '../../../core/utils/date.util';
import { AppPageHeader } from '../../../layout/app-page-header/app-page-header';
import { PurchaseForm } from './form/purchase-form/purchase-form';
import type { IPurchaseForm } from './interface/form';
import operationalUnitOptions from './meta/operational-unit.json';
import purchaseTypeOptions from './meta/purchase-type.json';

@Component({
  selector: 'app-belajar-form',
  imports: [AppPageHeader, HlmP, PurchaseForm, EmptyData, DisplayField],
  templateUrl: './belajar-form.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BelajarForm {
  protected readonly result = signal<IPurchaseForm | null>(null);
  protected readonly purchaseType = purchaseTypeOptions;
  protected readonly operationalUnit = operationalUnitOptions;

  protected onSubmitted(formData: IPurchaseForm): void {
    this.result.set(formData);
    appToast({
      type: 'success',
      title: 'Pembelian berhasil disimpan',
      description: `Pembelian ${formData.purchaseType} pada ${formData.purchaseDate} untuk unit ${formData.operationalUnit} berhasil disimpan.`,
    });
  }

  protected optionLabel(options: readonly { value: string; label: string }[], value: string): string {
    return options.find((option) => option.value === value)?.label ?? value;
  }

  protected purchaseDateLabel(value: IPurchaseForm['purchaseDate']): string {
    return DateUtil.formatDate(value);
  }
}
