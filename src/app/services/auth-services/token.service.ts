import { Injectable } from '@angular/core';
import { TokenPayload } from '../../auth-interfaces/TokenPayload';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private readonly TOKEN_KEY = 'token';
  private readonly REFRESH_TOKEN_KEY = 'refreshToken';
  private readonly ADMIN_TOKEN_KEY = 'admin_token';

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  setToken(token: string): void {
    localStorage.setItem(this.TOKEN_KEY, token);
  }

  clearTokens(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.REFRESH_TOKEN_KEY);
    localStorage.removeItem(this.ADMIN_TOKEN_KEY);
  }

  startImpersonation(impersonationToken: string, username: string): void {
    localStorage.setItem(this.ADMIN_TOKEN_KEY, this.getToken()!);
    localStorage.setItem('impersonated_username', username);
    this.setToken(impersonationToken);
  }

  exitImpersonation(): void {
    const adminToken = localStorage.getItem(this.ADMIN_TOKEN_KEY);
    if (adminToken) {
      this.setToken(adminToken);
      localStorage.removeItem(this.ADMIN_TOKEN_KEY);
      localStorage.removeItem('impersonated_username');
    }
  }

  isImpersonating(): boolean {
    return !!localStorage.getItem(this.ADMIN_TOKEN_KEY);
  }

  getImpersonatedUsername(): string {
    return localStorage.getItem('impersonated_username') ?? '';
  }

  getImpersonationPayload(): { impersonatedUserId: number; impersonatedByAdminId: number } | null {
    const token = this.getToken();
    if (!token) return null;
    const payload = this.parseToken(token);
    if (!payload?.impersonatedBy) return null;
    return { impersonatedUserId: payload.id, impersonatedByAdminId: payload.impersonatedBy };
  }

  parseToken(token: string): TokenPayload | null {
    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload) as TokenPayload;
    } catch {
      return null;
    }
  }

  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const payload = this.parseToken(token);
    if (!payload) return false;

    // Reject if token has expired (exp is in seconds)
    const nowInSeconds = Math.floor(Date.now() / 1000);
    if (payload.exp && payload.exp < nowInSeconds) {
      this.clearTokens();
      return false;
    }

    return true;
  }
}
