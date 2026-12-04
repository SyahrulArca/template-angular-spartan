import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, inject, provideAppInitializer, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideSpartanHlm } from '@spartan-ng/helm/utils';
import { firstValueFrom } from 'rxjs';

import { routes } from './app.routes';
import { AuthService, authInterceptor, authRequestInterceptor } from './core/auth';
import { bindAppAlertService } from './core/components/app-alert-dialog/app-alert.util';
import { AppAlertService } from './core/services/app-alert';
import { provideLocale } from './core/i18n';
import { apiInterceptor } from './core/services/api';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideSpartanHlm(),
    provideHttpClient(withInterceptors([apiInterceptor, authRequestInterceptor, authInterceptor])),
    provideLocale(),
    provideAppInitializer(() => {
      const auth = inject(AuthService);
      return firstValueFrom(auth.bootstrapSession());
    }),
    provideAppInitializer(() => {
      bindAppAlertService(inject(AppAlertService));
    }),
  ],
};
