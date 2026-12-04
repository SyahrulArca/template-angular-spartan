import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AppHeaderClock } from './app-header-clock';

describe('AppHeaderClock', () => {
  let fixture: ComponentFixture<AppHeaderClock>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AppHeaderClock],
    }).compileComponents();

    fixture = TestBed.createComponent(AppHeaderClock);
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('renders weekday, date, and time', () => {
    const text = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(text).toMatch(/\d{2}/);
    expect(fixture.nativeElement.querySelector('time')?.getAttribute('datetime')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.header-clock-colon')?.textContent).toBe(':');
  });
});