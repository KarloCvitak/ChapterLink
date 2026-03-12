import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth-services/auth.service';
import { UserService } from '../../services/user-services/user.service';
import { PasswordMatchValidator } from '../../validators/passwowrd-match.validator';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {
  registerForm: FormGroup;
  usernameInUse = false;
  emailInUse = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private userService: UserService
  ) {
    this.registerForm = this.fb.group(
      {
        username: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        password: ['', Validators.required],
        confirmPassword: ['', Validators.required],
      },
      { validators: PasswordMatchValidator }
    );
  }

  onSubmit(): void {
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
