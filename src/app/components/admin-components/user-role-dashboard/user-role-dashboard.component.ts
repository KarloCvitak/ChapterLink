import { Component, OnInit } from '@angular/core';
import { forkJoin } from 'rxjs';
import { Router } from '@angular/router';
import { RoleService } from '../../../services/user-services/role.service';
import { ToastService } from '../../../services/toast.service';
import { ConfirmDialogService } from '../../../services/confirm-dialog.service';
import { AuthService } from '../../../services/auth-services/auth.service';
import { TokenService } from '../../../services/auth-services/token.service';
import { UserService } from '../../../services/user-services/user.service';
import { getAvatarColor } from '../../../utils/avatar-color';
import { HttpClient } from '@angular/common/http';
import { BOOK_ENDPOINTS, REVIEW_ENDPOINTS } from '../../../url_constants/urlConstants';

@Component({
  selector: 'app-user-role-dashboard',
  standalone: false,
  templateUrl: './user-role-dashboard.component.html',
  styleUrls: ['./user-role-dashboard.component.css']
})
export class UserRoleDashboardComponent implements OnInit {

  users: any[] = [];
  searchQuery = '';
  isLoading = true;
  totalReviews = 0;
  totalBooks = 0;
  getAvatarColor = getAvatarColor;

  readonly ADMIN_ROLE_ID = 1;

  constructor(
    private roleService: RoleService,
    private toastService: ToastService,
    private confirmService: ConfirmDialogService,
    private authService: AuthService,
    private tokenService: TokenService,
    private userService: UserService,
    private router: Router,
    private http: HttpClient,
  ) {}

  ngOnInit(): void {
    this.loadUsersAndRoles();
    this.loadPlatformStats();
  }

  loadPlatformStats(): void {
    forkJoin({
      reviews: this.http.get<any>(REVIEW_ENDPOINTS.BASE),
      books: this.http.get<any>(BOOK_ENDPOINTS.BOOK),
    }).subscribe({
      next: ({ reviews, books }) => {
        this.totalReviews = reviews.reviews?.length ?? 0;
        this.totalBooks = books.books?.length ?? 0;
      }
    });
  }

  loadUsersAndRoles(): void {
    this.isLoading = true;
    this.roleService.getAllUsersAndRoles().subscribe({
      next: (data) => {
        const userMap: Record<number, any> = {};
        for (const ur of (data.userRoles ?? [])) {
          if (!userMap[ur.user_id]) {
            userMap[ur.user_id] = {
              user_id: ur.user_id,
              username: ur.User?.username,
              email: ur.User?.email,
              Roles: [],
            };
          }
          if (ur.Role) {
            userMap[ur.user_id].Roles.push({
              role_id: ur.role_id,
              role_name: ur.Role.role_name,
            });
          }
        }
        this.users = Object.values(userMap);
        this.isLoading = false;
      },
      error: () => {
        this.toastService.show('Failed to load users', 'error');
        this.isLoading = false;
      }
    });
  }

  get filteredUsers(): any[] {
    const q = this.searchQuery.toLowerCase().trim();
    if (!q) return this.users;
    return this.users.filter(u =>
      u.username?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q)
    );
  }

  get adminCount(): number {
    return this.users.filter(u => this.isAdmin(u)).length;
  }

  isAdmin(user: any): boolean {
    return user.Roles?.some((r: any) => r.role_id === this.ADMIN_ROLE_ID);
  }

  getUserInitials(username: string): string {
    return username ? username.slice(0, 2).toUpperCase() : '??';
  }

  grantAdmin(user: any): void {
    this.roleService.addRoleToUser(user.user_id, this.ADMIN_ROLE_ID).subscribe({
      next: () => {
        this.toastService.show(`${user.username} is now an Admin`, 'success');
        this.loadUsersAndRoles();
      },
      error: () => this.toastService.show('Failed to grant admin role', 'error'),
    });
  }

  get currentUserId(): number | null {
    return this.userService.getCurrentUserId();
  }

  loginAs(user: any): void {
    this.authService.impersonateUser(user.user_id).subscribe({
      next: (res) => {
        if (res.status === 'OK') {
          this.tokenService.startImpersonation(res.token, res.username);
          this.toastService.show(`Now viewing as ${user.username}`, 'info');
          this.router.navigate(['/']);
        }
      },
      error: () => this.toastService.show('Failed to impersonate user', 'error'),
    });
  }

  revokeAdmin(user: any): void {
    this.confirmService.confirm(
      `Remove Admin role from ${user.username}?`,
      'Revoke Admin',
      true
    ).subscribe(ok => {
      if (!ok) return;
      this.roleService.removeRoleFromUser(user.user_id, this.ADMIN_ROLE_ID).subscribe({
        next: () => {
          this.toastService.show(`Admin role removed from ${user.username}`, 'info');
          this.loadUsersAndRoles();
        },
        error: () => this.toastService.show('Failed to revoke admin role', 'error'),
      });
    });
  }
}
