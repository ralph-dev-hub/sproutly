import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService, UserRole } from '../services/auth';
import { Header } from '../shared/header/header';

@Component({
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    Header
  ],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {
  activeTab: UserRole = 'teacher'; // Default selected tab
  identifier = '';                 // Holds email OR student ID
  password = '';
  showPassword = false;
  errorMessage = '';
  isLoading = false;

  constructor(private authService: AuthService, private router: Router) {}

  selectTab(role: UserRole): void {
    this.activeTab = role;
    this.identifier = '';
    this.errorMessage = '';
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.errorMessage = '';
    this.isLoading = true;

    this.authService.login({
      selectedRole: this.activeTab,
      identifier: this.identifier.trim(),
      password: this.password
    }).subscribe({
      next: (res) => {
        this.isLoading = false;
        if (res.success && res.user) {
          // Route to the matching nested dashboard based on DB role
          this.router.navigate(['/main', `${res.user.role}-dashboard`]);
        } else {
          this.errorMessage = res.message || 'Login failed.';
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || 'Unable to connect to server.';
      }
    });
  }
}