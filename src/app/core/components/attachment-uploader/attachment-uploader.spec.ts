import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AttachmentUploader } from './attachment-uploader';

@Component({
  imports: [AttachmentUploader],
  template: `<app-attachment-uploader />`,
})
class Host {}

describe('AttachmentUploader', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[type="file"]')).toBeTruthy();
  });
});