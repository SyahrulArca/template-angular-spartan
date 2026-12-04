import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MultiImageUploader } from './multi-image-uploader';

@Component({
  imports: [MultiImageUploader],
  template: `<app-multi-image-uploader [images]="[]" (imagesChange)="list = $event" />`,
})
class Host {
  list: unknown[] = [];
}

describe('MultiImageUploader', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[type="file"]')).toBeTruthy();
  });
});