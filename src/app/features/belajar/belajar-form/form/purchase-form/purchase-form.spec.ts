import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { IPurchaseForm } from '../../interface/form';
import { PurchaseForm } from './purchase-form';

describe('PurchaseForm', () => {
  let component: PurchaseForm;
  let fixture: ComponentFixture<PurchaseForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PurchaseForm],
    }).compileComponents();

    fixture = TestBed.createComponent(PurchaseForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('emits the submitted value for the parent', () => {
    const emitted: IPurchaseForm[] = [];
    component.submitted.subscribe((value) => emitted.push(value));
    const value: IPurchaseForm = {
      purchaseType: 'goods',
      purchaseDate: '2026-11-24',
      operationalUnit: 'bandung',
      grandTotal: 1_500_000,
    };
    const form = component as unknown as {
      form: { setValue: (next: IPurchaseForm) => void };
      submit: () => void;
    };

    form.form.setValue(value);
    form.submit();

    expect(emitted).toEqual([value]);
  });
});
