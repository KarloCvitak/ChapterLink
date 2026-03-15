import { Injectable } from '@angular/core';
import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { Router } from '@angular/router';
import { TokenService } from '../services/auth-services/token.service';
import { ToastService } from '../services/toast.service';

@Injectable()
export class ErrorInterceptor implements HttpInterceptor {

  constructor(
    private router: Router,
    private tokenService: TokenService,
    private toastService: ToastService,
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Skip Google Books API — errors there are handled per-component
    if (request.url.includes('googleapis.com')) {
      return next.handle(request);
    }

    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        switch (error.status) {
          case 401:
            this.tokenService.clearTokens();
            this.router.navigate(['/auth/login']);
            break;
          case 403:
            this.toastService.show('You are not authorized to do that', 'error');
            break;
          case 500:
            this.toastService.show('Server error — please try again later', 'error');
            break;
        }
        return throwError(() => error);
      })
    );
  }
}
