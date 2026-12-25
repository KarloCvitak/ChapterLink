import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-services/auth.service';
import { UserService } from '../../services/user-services/user.service';
import { PasswordMatchValidator } from '../../validators/password-match.validator';

@Component({
  selector: 'app-register',
  standalone: false,
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent implements OnInit, OnDestroy {
  registerForm: FormGroup;
  usernameInUse = false;
  emailInUse = false;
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
    private router: Router,
    private userService: UserService
  ) {
    this.registerForm = this.fb.group(
      {
        username: ['', [Validators.required, Validators.minLength(3)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: PasswordMatchValidator }
    );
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
    this.registerForm.markAllAsTouched();
    if (this.registerForm.invalid) return;

    const { username, email, password } = this.registerForm.value;

    this.userService.checkUsernameEmail(username, email).subscribe({
      next: (response) => {
        this.usernameInUse = response.usernameInUse;
        this.emailInUse = response.emailInUse;

        if (!this.usernameInUse && !this.emailInUse) {
          this.authService.register({ username, email, password }).subscribe({
            next: () => this.router.navigate(['/auth/login']),
            error: () => {
              this.errorMessage = 'Registration failed. Please try again.';
            },
          });
        }
      },
      error: () => {
        this.errorMessage = 'Could not verify username/email availability.';
      },
    });
  }
}
