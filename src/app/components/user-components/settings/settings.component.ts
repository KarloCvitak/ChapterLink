import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../services/user-services/user.service';
import { TokenService } from '../../../services/auth-services/token.service';
import { ToastService } from '../../../services/toast.service';
import { PasswordMatchValidator } from '../../../validators/password-match.validator';
import { getAvatarColor } from '../../../utils/avatar-color';

@Component({
  selector: 'app-settings',
  standalone: false,
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.css'],
})
export class SettingsComponent implements OnInit {
  userId: number | null = null;
  user: any = null;
  isSavingProfile = false;
  isSavingPassword = false;
  activeTab: 'profile' | 'security' = 'profile';

  profileForm!: FormGroup;
  passwordForm!: FormGroup;

  getAvatarColor = getAvatarColor;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private tokenService: TokenService,
    private toastService: ToastService,
  ) {}

  ngOnInit(): void {
    this.userId = this.userService.getCurrentUserId();
    this.profileForm = this.fb.group({
      username: ['', [Validators.required, Validators.minLength(3)]],
      email: ['', [Validators.required, Validators.email]],
    });
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required],
    }, { validators: PasswordMatchValidator });

    this.userService.getUserById(this.userId).subscribe({
      next: (r) => {
        if (r.status === 'OK') {
          this.user = r.user;
          this.profileForm.patchValue({ username: r.user.username, email: r.user.email });
        }
      }
    });
  }

  saveProfile(): void {
    this.profileForm.markAllAsTouched();
    if (this.profileForm.invalid) return;
    this.isSavingProfile = true;
    this.userService.updateProfile(this.userId, this.profileForm.value).subscribe({
      next: () => {
        this.toastService.show('Profile updated', 'success');
        this.isSavingProfile = false;
      },
      error: (err) => {
        this.toastService.show(err.error?.message ?? 'Update failed', 'error');
        this.isSavingProfile = false;
      }
    });
  }

  savePassword(): void {
    this.passwordForm.markAllAsTouched();
    if (this.passwordForm.invalid) return;
    this.isSavingPassword = true;
    const { currentPassword, newPassword } = this.passwordForm.value;
    this.userService.updateProfile(this.userId, { currentPassword, newPassword }).subscribe({
      next: () => {
        this.toastService.show('Password changed', 'success');
        this.passwordForm.reset();
        this.isSavingPassword = false;
      },
      error: (err) => {
        this.toastService.show(err.error?.message ?? 'Password change failed', 'error');
        this.isSavingPassword = false;
      }
    });
  }
}
