import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { delay, of, throwError } from 'rxjs';
import { AsyncCombobox } from './async-combobox';

type Option = { id: string; name: string };

@Component({
  imports: [AsyncCombobox],
  template: `
    <app-async-combobox
      [loadOptions]="load"
      [getOptionLabel]="label"
      [getOptionValue]="id"
      [debounceMs]="200"
      [minSearchLength]="1"
      errorText="Gagal memuat"
    />
  `,
})
class Host {
  readonly calls = signal<string[]>([]);
  readonly failNext = signal(false);
  readonly load = (keyword: string, _limit: number) => {
    this.calls.update((items) => [...items, keyword]);
    if (this.failNext()) {
      this.failNext.set(false);
      return throwError(() => new Error('fail'));
    }
    return of<Option[]>([{ id: '1', name: keyword }]).pipe(delay(0));
  };
  readonly label = (o: Option) => o.name;
  readonly id = (o: Option) => o.id;
}

describe('AsyncCombobox', () => {
  beforeEach(() => vi.useFakeTimers());

  afterEach(() => vi.useRealTimers());

  function inputEl(fixture: ReturnType<typeof TestBed.createComponent>): HTMLInputElement {
    return fixture.nativeElement.querySelector('input');
  }

  function type(fixture: ReturnType<typeof TestBed.createComponent>, text: string): void {
    const input = inputEl(fixture);
    input.value = text;
    input.dispatchEvent(new Event('input'));
    fixture.detectChanges();
  }

  it('debounces API calls and respects minSearchLength', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();

    type(fixture, 'a');
    vi.advanceTimersByTime(199);
    expect(fixture.componentInstance.calls()).toEqual([]);

    vi.advanceTimersByTime(1);
    await vi.runAllTimersAsync();
    expect(fixture.componentInstance.calls()).toEqual(['a']);
  });

  it('trims keyword and skips whitespace-only input', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();

    type(fixture, '  jo  ');
    vi.advanceTimersByTime(200);
    await vi.runAllTimersAsync();
    expect(fixture.componentInstance.calls()).toEqual(['jo']);
  });

  it('keeps searching after loadOptions error', async () => {
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.failNext.set(true);
    fixture.detectChanges();

    type(fixture, 'x');
    vi.advanceTimersByTime(200);
    await vi.runAllTimersAsync();

    type(fixture, 'y');
    vi.advanceTimersByTime(200);
    await vi.runAllTimersAsync();

    expect(fixture.componentInstance.calls()).toEqual(['x', 'y']);
  });
});