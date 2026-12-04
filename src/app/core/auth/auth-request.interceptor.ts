import { type HttpHandlerFn, type HttpInterceptorFn } from '@angular/common/http';
import { SKIP_AUTH } from '../services/api/api.context';
import { isFrontendAuthStorage, readAccessToken } from './auth-cookie.util';

/** Mode frontend: kirim access token dari cookie sebagai Bearer. */
export const authRequestInterceptor: HttpInterceptorFn = (request, next: HttpHandlerFn) => {
  if (!isFrontendAuthStorage() || request.context.get(SKIP_AUTH)) {
    return next(request);
  }

  const token = readAccessToken();
  if (!token) {
    return next(request);
  }

  return next(
    request.clone({
      setHeaders: { Authorization: `Bearer ${token}` },
    }),
  );
};