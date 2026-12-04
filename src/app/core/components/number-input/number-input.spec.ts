import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { NumberFormatContextService } from '../../services/number.service';
import { NumberInput } from './number-input';
import {
  formatEditableNumber,
  parseEditableNumber,
  sanitizeTypedText,
} from './number-input.util';

@Component({
  imports: [ReactiveFormsModule, NumberInput],
  template: `<app-number-input [formControl]="amount" [decimal]="0" [allowNegative]="false" />`,
})
class Host {
  readonly amount = new FormControl<number | null>(null);
}

@Component({
  imports: [ReactiveFormsModule, NumberInput],
  template: `<app-number-input [formControl]="amount" [decimal]="2" />`,
})
class DecimalHost {
  readonly amount = new FormControl<number | null>(null);
}

describe('number-input.util', () => {
  it('sanitizes letters and formats thousands', () => {
    expect(sanitizeTypedText('12a3b4', ',', '.', true, 0)).toBe('1234');
    expect(formatEditableNumber(1500, ',', '.', 0)).toBe('1,500');
    expect(parseEditableNumber('15,000,000', ',', '.')).toBe(15_000_000);
    expect(formatEditableNumber(15_000_000, '.', ',', 0)).toBe('15.000.000');
    expect(parseEditableNumber('15.000.000', '.', ',')).toBe(15_000_000);
  });
});

describe('NumberInput', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [Host, DecimalHost] });
    TestBed.inject(NumberFormatContextService).setFormat('us-format');
  });

  it('blocks letters and formats thousands while typing', async () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '1a2b3c4';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.amount.value).toBe(1234);
    expect(input.value).toBe('1,234');
  });

  it('keeps decimal digits when decimal > 0', async () => {
    const fixture = TestBed.createComponent(DecimalHost);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '12.5';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.amount.value).toBe(12.5);
  });

  it('uses UK thousand separator when global format is uk-format', async () => {
    TestBed.inject(NumberFormatContextService).setFormat('uk-format');
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '15000000';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(input.value).toBe('15.000.000');
    expect(host.amount.value).toBe(15_000_000);
  });

  it('shows 15,000,000 in the field while FormControl stays 15000000', async () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '15000000';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(input.value).toBe('15,000,000');
    expect(host.amount.value).toBe(15_000_000);
    expect(typeof host.amount.value).toBe('number');
  });

  it('accepts pasted formatted value without changing the numeric model', async () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '15,000,000';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.amount.value).toBe(15_000_000);
    expect(input.value).toBe('15,000,000');
  });

  it('propagates null when cleared', async () => {
    const fixture = TestBed.createComponent(Host);
    const host = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('input') as HTMLInputElement;
    input.value = '100';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();

    expect(host.amount.value).toBeNull();
  });
});