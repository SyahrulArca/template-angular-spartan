import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideMoon, lucideSun } from '@ng-icons/lucide';
import { HlmBreadcrumbImports } from '@spartan-ng/helm/breadcrumb';
import { HlmButtonImports } from '@spartan-ng/helm/button';
import { HlmSeparatorImports } from '@spartan-ng/helm/separator';
import { filter, map } from 'rxjs';
import { ThemeService } from '../../core/services/theme.service';
import { AppGlobalSearch } from './ui/app-global-search/app-global-search';
import { AppHeaderClock } from './ui/app-header-clock/app-header-clock';
import { AppHeaderNotification } from './ui/app-header-notification/app-header-notification';
import { AppHeaderProduct } from './ui/app-header-product/app-header-product';
import { AppHeaderUser } from './ui/app-header-user/app-header-user';

@Component({
  selector: 'app-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block min-w-0 flex-1' },
  imports: [
    HlmBreadcrumbImports,
    HlmButtonImports,
    HlmSeparatorImports,
    NgIcon,
    AppHeaderProduct,
    AppHeaderNotification,
    AppHeaderUser,
    AppGlobalSearch,
    AppHeaderClock,
  ],
  providers: [
    provideIcons({
      lucideSun,
      lucideMoon,
    }),
  ],
  template: `
    <div class="flex w-full min-w-0 items-center gap-3">
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <div class="hidden md:block">
          <app-header-clock />
        </div>
        <div hlmSeparator orientation="vertical" class="hidden sm:block"></div>

        <nav hlmBreadcrumb class="min-w-0">
          <ol hlmBreadcrumbList>
            <li hlmBreadcrumbItem>
              <a hlmBreadcrumbLink link="/dashboard">Home</a>
            </li>
            @if (breadcrumb() !== 'Home') {
              <li hlmBreadcrumbSeparator></li>
              <li hlmBreadcrumbItem>
                <span hlmBreadcrumbPage>{{ breadcrumb() }}</span>
              </li>
            }
          </ol>
        </nav>
      </div>

      <app-global-search />

      <div class="flex flex-1 items-center justify-end gap-4">
        <button
          hlmBtn
          variant="ghost"
          size="icon-sm"
          type="button"
          (click)="theme.toggle()"
          [attr.aria-label]="theme.dark() ? 'Switch to light mode' : 'Switch to dark mode'"
        >
          @if (theme.dark()) {
            <ng-icon name="lucideSun" />
          } @else {
            <ng-icon name="lucideMoon" />
          }
        </button>

        <app-header-product />
        <app-header-notification />
        <app-header-user />
      </div>
    </div>
  `,
})
export class AppHeader {
  protected readonly theme = inject(ThemeService);
  private readonly router = inject(Router);

  private readonly navigationEnd = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(() => this.router.routerState.snapshot.root),
    ),
    { initialValue: this.router.routerState.snapshot.root },
  );

  protected readonly breadcrumb = computed(() => {
    let route = this.navigationEnd();
    while (route.firstChild) {
      route = route.firstChild;
    }
    const label = route.data['breadcrumb'];
    return typeof label === 'string' ? label : 'Home';
  });
}