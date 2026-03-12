import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { USER_ENDPOINTS } from '../../url_constants/urlConstants';

@Injectable({ providedIn: 'root' })
export class RoleService {
  private readonly baseUrl = USER_ENDPOINTS.ROLES;

  constructor(private http: HttpClient) {}

  /** GET /api/user_roles/user/:userId → { userRoles: [{role_id, Role: {role_name}}] } */
  getUserRoles(userId: number | null): Observable<any> {
    return this.http.get(`${this.baseUrl}/user/${userId}`);
  }

  /** GET /api/user_roles/ → { userRoles: [{user_id, role_id, User, Role}] } */
  getAllUsersAndRoles(): Observable<any> {
    return this.http.get(this.baseUrl);
  }

  /** POST /api/user_roles/ body: {user_id, role_id} */
  addRoleToUser(userId: number, roleId: number): Observable<any> {
    return this.http.post(this.baseUrl, { user_id: userId, role_id: roleId });
  }

  /** DELETE /api/user_roles/user/:userId/role/:roleId */
  removeRoleFromUser(userId: number, roleId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/user/${userId}/role/${roleId}`);
  }
}
