import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { TokenService } from '../services/auth-services/token.service';

/**
 * Functional route guard — replaces the deprecated class-based CanActivate.
 * Usage in routes: canActivate: [authGuard]
 */
export const authGuard: CanActivateFn = () => {
  const tokenService = inject(TokenService);
  const router = inject(Router);

  if (tokenService.isLoggedIn()) {
    return true;
  }

  return router.createUrlTree(['/auth/login']);
};

/**
 * @deprecated Use the functional `authGuard` instead.
 * Kept temporarily for compatibility while migrating route definitions.
 */
import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class AuthenticationGuard implements CanActivate {
  constructor(private tokenService: TokenService, private router: Router) {}

  canActivate(): boolean {
    if (this.tokenService.isLoggedIn()) return true;
    this.router.navigate(['/auth/login']);
    return false;
  }
}
