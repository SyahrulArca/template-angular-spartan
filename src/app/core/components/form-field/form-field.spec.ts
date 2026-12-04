import { Component, ChangeDetectionStrategy, TemplateRef, ViewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { FormControl, Validators } from '@angular/forms';
import type { FormFieldInformationContent } from './form-field.types';
import { FormField } from './form-field';

@Component({
  selector: 'app-form-field-info-stub',
  template: '<span data-testid="info-component">Komponen info</span>',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class FormFieldInfoStub {}

@Component({
  imports: [FormField],
  template: `
    <app-form-field
      [control]="email"
      type="email"
      label="Email"
      [errorMessages]="{ required: 'Wajib' }"
    />
  `,
})
class Host {
  readonly email = new FormControl('', { nonNullable: true, validators: [Validators.required] });
}

@Component({
  imports: [FormField],
  template: `
    <app-form-field
      [control]="user"
      type="asyncCombobox"
      label="User"
      [fieldProps]="{}"
    />
  `,
})
class AsyncComboboxMisconfigHost {
  readonly user = new FormControl(null);
}

@Component({
  imports: [FormField],
  template: `
    <app-form-field [control]="day" type="date" label="Tanggal" placeholder="Pilih hari" />
    <app-form-field [control]="span" type="dateRange" label="Periode" />
  `,
})
class DateHost {
  readonly day = new FormControl<Date | null>(null);
  readonly span = new FormControl<[Date, Date] | null>(null);
}

@Component({
  imports: [FormField],
  template: `
    <app-form-field
      [control]="kind"
      type="select"
      label="Jenis"
      placeholder="Pilih jenis"
      [options]="options"
    />
  `,
})
class SelectHost {
  readonly kind = new FormControl('', { nonNullable: true });
  readonly options = [
    { value: 'goods', label: 'Barang' },
    { value: 'service', label: 'Jasa' },
  ];
}

@Component({
  imports: [FormField],
  template: `
    <app-form-field
      [control]="ctrl"
      label="Nominal"
      [isRequired]="required"
      [withInformation]="withInformation"
      [informationContent]="information"
    />
  `,
})
class InformationHost {
  readonly ctrl = new FormControl('', { nonNullable: true });
  required = false;
  withInformation = false;
  information: FormFieldInformationContent | undefined;
}

@Component({
  imports: [FormField],
  template: `
    <app-form-field
      [control]="ctrl"
      label="Nominal"
      [withInformation]="true"
      [informationContent]="FormFieldInfoStub"
    />
  `,
})
class InformationComponentHost {
  readonly ctrl = new FormControl('', { nonNullable: true });
  readonly FormFieldInfoStub = FormFieldInfoStub;
}

describe('FormField', () => {
  it('shows async combobox misconfiguration alert when fieldProps incomplete', () => {
    const fixture = TestBed.createComponent(AsyncComboboxMisconfigHost);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('loadOptions');
  });

  it('shows the option label for a static select', () => {
    const fixture = TestBed.createComponent(SelectHost);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const button = root.querySelector<HTMLButtonElement>('[data-slot=select-trigger]');

    expect(button?.textContent).toContain('Pilih jenis');
    expect(button?.id).toBe(root.querySelector('label')?.getAttribute('for'));

    fixture.componentInstance.kind.setValue('service');
    fixture.detectChanges();

    expect(button?.textContent).toContain('Jasa');
  });

  it('shows mapped error after touch when invalid', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();

    const host = fixture.componentInstance;
    host.email.markAsTouched();
    fixture.detectChanges();

    const err = fixture.nativeElement.querySelector('[id$="-error"]');
    expect(err?.textContent?.trim()).toBe('Wajib');
  });

  it('does not show the information icon when withInformation is false', () => {
    const fixture = TestBed.createComponent(InformationHost);
    fixture.componentInstance.withInformation = false;
    fixture.componentInstance.information = 'Ada tooltip';
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('button[aria-label="Informasi tambahan"]'),
    ).toBeNull();
  });

  it('does not show the information icon when content is an empty string', () => {
    const fixture = TestBed.createComponent(InformationHost);
    fixture.componentInstance.withInformation = true;
    fixture.componentInstance.information = '   ';
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('button[aria-label="Informasi tambahan"]'),
    ).toBeNull();
  });

  it('shows the information icon after the required marker with lucide circle-question-mark', () => {
    const fixture = TestBed.createComponent(InformationHost);
    const host = fixture.componentInstance;
    host.withInformation = true;
    host.required = true;
    host.information = 'Total termasuk pajak.';
    fixture.detectChanges();

    const label: HTMLLabelElement | null = fixture.nativeElement.querySelector('label');
    const requiredMark = label?.querySelector('[aria-hidden="true"]');
    const infoButton = label?.querySelector<HTMLButtonElement>(
      'button[aria-label="Informasi tambahan"]',
    );

    expect(infoButton).not.toBeNull();
    expect(infoButton?.querySelector('ng-icon')).not.toBeNull();
    expect(requiredMark?.compareDocumentPosition(infoButton!) & Node.DOCUMENT_POSITION_FOLLOWING).toBe(
      Node.DOCUMENT_POSITION_FOLLOWING,
    );
  });

  it('accepts a component type as informationContent', () => {
    const fixture = TestBed.createComponent(InformationComponentHost);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('button[aria-label="Informasi tambahan"]'),
    ).not.toBeNull();
  });

  it('accepts a template as informationContent', () => {
    @Component({
      imports: [FormField],
      template: `
        <ng-template #tipTpl><span data-testid="info-template">Dari template</span></ng-template>
        <app-form-field
          #field
          [control]="ctrl"
          label="Nominal"
          [withInformation]="true"
        />
      `,
    })
    class TemplateHost {
      @ViewChild('tipTpl') tipTpl!: TemplateRef<unknown>;
      @ViewChild('field') field!: FormField;
      readonly ctrl = new FormControl('', { nonNullable: true });
    }

    const fixture = TestBed.createComponent(TemplateHost);
    fixture.detectChanges();
    const fieldRef = fixture.debugElement.query(By.directive(FormField)).componentRef;
    fieldRef.setInput('informationContent', fixture.componentInstance.tipTpl);
    fixture.detectChanges();

    expect(
      fixture.nativeElement.querySelector('button[aria-label="Informasi tambahan"]'),
    ).not.toBeNull();
  });

  it('shows a formatted date and date range from the control', () => {
    const fixture = TestBed.createComponent(DateHost);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const root: HTMLElement = fixture.nativeElement;
    const [dayButton, rangeButton] = [
      ...root.querySelectorAll<HTMLButtonElement>('[data-slot=date-picker-trigger] button'),
    ];

    expect(dayButton.textContent).toContain('Pilih hari');
    expect(rangeButton.textContent).toContain('Pilih rentang tanggal');
    expect(dayButton.id).toBe(root.querySelector('label')?.getAttribute('for'));

    host.day.setValue(new Date(2026, 6, 28));
    host.span.setValue([new Date(2026, 6, 1), new Date(2026, 6, 28)]);
    fixture.detectChanges();

    expect(dayButton.textContent).toContain('28');
    expect(dayButton.textContent).toContain('2026');
    expect(rangeButton.textContent).toContain('2026');
    expect(rangeButton.textContent).toContain('-');
  });
});