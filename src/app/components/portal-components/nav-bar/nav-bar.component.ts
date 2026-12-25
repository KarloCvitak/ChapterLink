import { Component, HostListener, OnInit } from '@angular/core';
import { UserService } from '../../../services/user-services/user.service';
import { RoleService } from '../../../services/user-services/role.service';

@Component({
  selector: 'app-nav-bar',
  standalone: false,
  templateUrl: './nav-bar.component.html',
  styleUrls: ['./nav-bar.component.css'],
})
export class NavBarComponent implements OnInit {
  userId: number | null = null;
  isAdmin = false;
  hidden = false;

  private lastScrollY = 0;

  constructor(
    private userService: UserService,
    private roleService: RoleService,
  ) {}

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId();
    this.roleService.getUserRoles(this.userId).subscribe({
      next: (response) => {
        this.isAdmin = response.roles?.some((r: any) => r.role_name === 'Admin') ?? false;
      }
    });
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const currentY = window.scrollY;
    const delta = currentY - this.lastScrollY;

    if (delta > 6 && currentY > 80) {
      // Scrolling down — hide
      this.hidden = true;
    } else if (delta < -6) {
      // Scrolling up — show
      this.hidden = false;
    }

    this.lastScrollY = currentY;
  }
}
