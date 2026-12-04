import { ChangeDetectionStrategy, Component, computed } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { interval, map, startWith } from 'rxjs';

const LOCALE = 'id-ID';

@Component({
  selector: 'app-header-clock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex items-center gap-2' },
  styles: `
    @keyframes header-clock-colon {
      0%,
      49% {
        opacity: 1;
      }
      50%,
      100% {
        opacity: 0;
      }
    }

    .header-clock-colon {
      animation: header-clock-colon 1s step-end infinite;
    }
  `,
  template: `
    <div class="flex flex-col">
      <strong class="text-sm font-bold">{{ weekday() }}</strong>
      <span class="text-xs text-muted-foreground">{{ calendarDate() }}</span>
    </div>
    <time class="text-[2rem] leading-none text-brand-deep-cocoa" [attr.datetime]="dateTimeAttr()">
      {{ hour() }}<span class="header-clock-colon" aria-hidden="true">:</span>{{ minute() }}
    </time>
  `,
})
export class AppHeaderClock {
  private readonly now = toSignal(
    interval(1000).pipe(
      startWith(0),
      map(() => new Date()),
    ),
    { initialValue: new Date() },
  );

  protected readonly weekday = computed(() =>
    new Intl.DateTimeFormat(LOCALE, { weekday: 'long' }).format(this.now()),
  );

  protected readonly calendarDate = computed(() =>
    new Intl.DateTimeFormat(LOCALE, { day: 'numeric', month: 'long' }).format(this.now()),
  );

  protected readonly hour = computed(() => clockPart(this.now(), 'hour'));

  protected readonly minute = computed(() => clockPart(this.now(), 'minute'));

  protected readonly dateTimeAttr = computed(() => this.now().toISOString());
}

function clockPart(date: Date, type: 'hour' | 'minute'): string {
  const part = new Intl.DateTimeFormat(LOCALE, {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
    .formatToParts(date)
    .find((p) => p.type === type);
  return part?.value ?? '00';
}
