import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { FileUploader } from './file-uploader';

@Component({
  imports: [FileUploader],
  template: `<app-file-uploader [control]="attachment" [allowedExtensions]="['.txt']" />`,
})
class Host {
  readonly attachment = new FormControl<File | null>(null);
}

describe('FileUploader', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[type="file"]')).toBeTruthy();
  });
});