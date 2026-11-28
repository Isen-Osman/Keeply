import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, switchMap, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const token = auth.token;
  const authReq = token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  return next(authReq).pipe(
    catchError(err => {
      if (err.status !== 401 || req.url.includes('/auth/')) return throwError(() => err);
      return auth.refresh().pipe(
        switchMap(() => next(req.clone({ setHeaders: { Authorization: `Bearer ${auth.token}` } }))),
        catchError(e => { auth.clear(); return throwError(() => e); })
      );
    })
  );
};
