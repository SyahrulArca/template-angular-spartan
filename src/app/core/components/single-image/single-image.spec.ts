import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl } from '@angular/forms';
import { SingleImage } from './single-image';

@Component({
  imports: [SingleImage],
  template: `<app-single-image [control]="photo" />`,
})
class Host {
  readonly photo = new FormControl<File | string | null>(null);
}

describe('SingleImage', () => {
  it('should create', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('input[type="file"]')).toBeTruthy();
  });
});