import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { TokenService } from '../auth-services/token.service';
import { USER_ENDPOINTS, AUTH_ENDPOINTS } from '../../url_constants/urlConstants';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient, private tokenService: TokenService) {}

  getUserById(userId: number | null): Observable<any> {
    return this.http.get(`${USER_ENDPOINTS.BASE}/${userId}`);
  }

  updateUsername(userId: number | null, username: string): Observable<any> {
    return this.http.put(`${USER_ENDPOINTS.BASE}/${userId}`, { username });
  }

  getCurrentUserId(): number | null {
    const token = this.tokenService.getToken();
    if (!token) return null;
    return this.tokenService.parseToken(token)?.id ?? null;
  }

  checkUsernameEmail(username: string, email: string): Observable<any> {
    return this.http.post(AUTH_ENDPOINTS.CHECK_USERNAME_EMAIL, { username, email });
  }
}
