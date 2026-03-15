import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenService } from '../services/auth-services/token.service';

export const profileRedirectGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  const token = tokenService.getToken();
  const userId = token ? tokenService.parseToken(token)?.id : null;

  if (userId) {
    return router.createUrlTree(['/profile', userId]);
  }
  return router.createUrlTree(['/auth/login']);
};
