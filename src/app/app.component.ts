import { Component, HostListener } from '@angular/core';
import { UserService } from './services/user-services/user.service';
import { TokenService } from './services/auth-services/token.service';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router } from '@angular/router';
import { trigger, transition, style, animate, query } from '@angular/animations';
import { Title } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  standalone: false,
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

  get isImpersonating(): boolean { return this.tokenService.isImpersonating(); }
  get impersonatedUsername(): string { return this.tokenService.getImpersonatedUsername(); }
  theme: 'light' | 'dark' | 'black' = 'light';
  showScrollTop = false;
  loadingBar = false;
  loadingProgress = 0;
  private progressInterval: any;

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
    private router: Router,
    private titleService: Title
  ) {
    // Apply saved theme immediately to avoid flash
    const saved = localStorage.getItem('cl-theme');
    this.theme = (saved === 'dark' || saved === 'black') ? saved : 'light';
    this.applyTheme();

    this.router.events.subscribe((event: any) => {
      if (event instanceof NavigationStart) {
        this.loadingBar = true;
        this.loadingProgress = 0;
        clearInterval(this.progressInterval);
        this.progressInterval = setInterval(() => {
          if (this.loadingProgress < 70) {
            this.loadingProgress = Math.min(70, this.loadingProgress + 3);
          }
        }, 30);
      } else if (event instanceof NavigationEnd) {
        clearInterval(this.progressInterval);
        this.loadingProgress = 100;
        setTimeout(() => {
          this.loadingBar = false;
          this.loadingProgress = 0;
        }, 300);
        this.showNav = !this.isAuthRoute(event.url);
        // Set page title from route data
        const route = this.router.routerState.snapshot.root;
        let child = route;
        while (child.firstChild) child = child.firstChild;
        const pageTitle = child.data?.['title'];
        this.titleService.setTitle(pageTitle ? `ChapterLink · ${pageTitle}` : 'ChapterLink');
      } else if (event instanceof NavigationCancel || event instanceof NavigationError) {
        clearInterval(this.progressInterval);
        this.loadingProgress = 100;
        setTimeout(() => {
          this.loadingBar = false;
          this.loadingProgress = 0;
        }, 300);
      }
    });
  }

  get themeIcon(): string {
    if (this.theme === 'light') return 'dark_mode';
    if (this.theme === 'dark') return 'nights_stay';
    return 'light_mode';
  }

  toggleDark(): void {
    const cycle: Record<string, 'light' | 'dark' | 'black'> = { light: 'dark', dark: 'black', black: 'light' };
    this.theme = cycle[this.theme];
    localStorage.setItem('cl-theme', this.theme);
    this.applyTheme();
  }

  exitImpersonation(): void {
    this.tokenService.exitImpersonation();
    this.router.navigate(['/user-role-dashboard']);
  }

  logout(): void {
    this.tokenService.clearTokens();
    this.router.navigate(['/auth/login']);
  }

  private applyTheme(): void {
    document.documentElement.setAttribute('data-theme', this.theme);
  }

  private isAuthRoute(url: string): boolean {
    return url.includes('/login') ||
      url.includes('/register') ||
      url.includes('/forgot-password');
  }
}
