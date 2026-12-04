import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HlmToasterImports } from '@spartan-ng/helm/sonner';
import { ResponsiveShellImports } from '../../core/components/responsive-shell';
import { ThemeService } from '../../core/services/theme.service';
import { AppHeader } from '../app-header/app-header';
import { AppSidebar } from '../app-sidebar/app-sidebar';

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'flex h-full min-h-0 flex-col overflow-hidden' },
  imports: [ResponsiveShellImports, AppSidebar, AppHeader, RouterOutlet, HlmToasterImports],
  template: `
    <app-responsive-shell class="min-h-0 flex-1 overflow-hidden">
      <app-header shellHeader />
      <app-sidebar shellSidebar />

      <div class="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-y-contain">
        <div class="mx-auto flex w-full max-w-[1880px] flex-col justify-start p-4 md:px-6">
          <router-outlet />
        </div>
      </div>
    </app-responsive-shell>

    <hlm-toaster [theme]="theme.dark() ? 'dark' : 'light'" position="bottom-right" />
  `,
})
export class AppShell {
  protected readonly theme = inject(ThemeService);
}