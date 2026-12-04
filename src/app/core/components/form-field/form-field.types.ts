import type { TemplateRef, Type } from '@angular/core';

export type FormFieldInformationContent = string | Type<unknown> | TemplateRef<unknown>;

export type FormFieldType =
  | 'text'
  | 'password'
  | 'email'
  | 'number'
  | 'textarea'
  | 'file'
  | 'select'
  | 'avatar'
  | 'image'
  | 'asyncCombobox'
  | 'numberInput'
  | 'date'
  | 'dateRange'
  | 'custom'; // escape hatch: kontrol sendiri lewat <ng-content>

export interface FormFieldOption {
  label: string;
  value: unknown;
}