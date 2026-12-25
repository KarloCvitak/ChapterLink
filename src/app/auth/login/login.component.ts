import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-services/auth.service';
import { TokenService } from '../../services/auth-services/token.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;
  errorMessage = '';

  readonly features = [
    { icon: 'import_contacts', title: 'Track your reading', desc: 'Organise books into Reading, Read, and Want to Read shelves.' },
    { icon: 'rate_review',     title: 'Write & share reviews', desc: 'Share your thoughts and ratings with the reading community.' },
    { icon: 'group',           title: 'Follow readers you trust', desc: 'Build a personalised feed from people whose taste you admire.' },
    { icon: 'playlist_add_check', title: 'Build curated lists', desc: 'Create and share themed book collections with anyone.' },
  ];
  activeSlide = 0;
  private slideInterval: any;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private tokenService: TokenService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }

  ngOnInit(): void {
    this.slideInterval = setInterval(() => {
      this.activeSlide = (this.activeSlide + 1) % this.features.length;
    }, 4000);
  }

  ngOnDestroy(): void {
    clearInterval(this.slideInterval);
  }

  onSubmit(): void {
    this.loginForm.markAllAsTouched();
    if (this.loginForm.invalid) return;

    this.authService.login(this.loginForm.value).subscribe({
      next: (response) => {
        if (response?.token) {
          this.tokenService.setToken(response.token);
          this.router.navigate(['']);
        } else {
          this.errorMessage = 'Invalid login response. Please try again.';
        }
      },
      error: () => {
        this.errorMessage = 'Incorrect email or password. Please try again.';
      },
    });
  }
}
