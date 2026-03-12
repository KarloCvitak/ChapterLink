import { Component, HostListener } from '@angular/core';
import { UserService } from './services/user-services/user.service';
import { TokenService } from './services/auth-services/token.service';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';
import { trigger, transition, style, animate, query } from '@angular/animations';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  animations: [
    trigger('routeAnim', [
      transition('* <=> *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(10px)' }),
          animate('200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
        ], { optional: true })
      ])
    ])
  ]
})
export class AppComponent {
  title = 'ChapterLink';
  showNav = true;
  isDark = false;
  showScrollTop = false;

  @HostListener('window:scroll')
  onScroll(): void {
    this.showScrollTop = window.scrollY > 400;
  }

  @HostListener('document:keydown', ['$event'])
  onKeydown(e: KeyboardEvent): void {
    // '/' focuses search (unless already in an input)
    if (e.key === '/' && !['INPUT','TEXTAREA'].includes((e.target as HTMLElement).tagName)) {
      e.preventDefault();
      const input = document.querySelector<HTMLInputElement>('.sb__input');
      input?.focus();
    }
    // Escape blurs search
    if (e.key === 'Escape') {
      const input = document.querySelector<HTMLInputElement>('.sb__input');
      input?.blur();
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  constructor(
    private userService: UserService,
    private tokenService: TokenService,
    private router: Router
  ) {
    // Apply saved theme immediately to avoid flash
    this.isDark = localStorage.getItem('cl-theme') === 'dark';
    this.applyTheme();

    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: any) => {
      this.showNav = !this.isAuthRoute(event.url);
    });
  }

  toggleDark(): void {
    this.isDark = !this.isDark;
    localStorage.setItem('cl-theme', this.isDark ? 'dark' : 'light');
    this.applyTheme();
  }

  logout(): void {
    this.tokenService.clearTokens();
    this.router.navigate(['/auth/login']);
  }

  private applyTheme(): void {
    document.documentElement.setAttribute('data-theme', this.isDark ? 'dark' : 'light');
  }

  private isAuthRoute(url: string): boolean {
    return url.includes('/login') ||
      url.includes('/register') ||
      url.includes('/forgot-password');
  }
}
