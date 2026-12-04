import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BelajarForm } from './belajar-form';
import type { IPurchaseForm } from './interface/form';

describe('BelajarForm', () => {
  let component: BelajarForm;
  let fixture: ComponentFixture<BelajarForm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BelajarForm],
    }).compileComponents();

    fixture = TestBed.createComponent(BelajarForm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows the submitted purchase in Hasil', () => {
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Empty Data');

    const value: IPurchaseForm = {
      purchaseType: 'goods',
      purchaseDate: '2026-07-28',
      operationalUnit: 'bandung',
      grandTotal: 2_500_000,
    };
    (component as unknown as { onSubmitted: (next: IPurchaseForm) => void }).onSubmitted(value);
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent as string;
    expect(text).toContain('Barang');
    expect(text).toContain('Bandung');
    expect(text).toContain('2026');
    expect(text).toContain('Rp');
    expect(text).not.toContain('Empty Data');
  });
});
