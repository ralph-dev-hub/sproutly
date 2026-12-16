import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export type UserRole = 'teacher' | 'student' | 'admin' | 'parent';

export interface LoginPayload {
  selectedRole: UserRole;
  identifier: string; // email for teacher/admin/parent, student ID for student
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  user?: {
    id: string;
    email: string;
    role: UserRole;
  };
  profile?: any;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Update this URL to match your XAMPP folder path
  private apiUrl = 'http://localhost/sproutly-api/login.php';

  constructor(private http: HttpClient) {}

  login(payload: LoginPayload): Observable<LoginResponse> {
    console.log('[AuthService] Login payload:', payload);
  
    return this.http.post<LoginResponse>(this.apiUrl, payload).pipe(
      tap((res) => {
        console.log('[AuthService] Login response:', res);
        if (res.success && res.user) {
          localStorage.setItem('sproutly_user', JSON.stringify(res.user));
          localStorage.setItem('sproutly_profile', JSON.stringify(res.profile || {}));
        }
      })
    );
  }

  getCurrentUser() {
    const data = localStorage.getItem('sproutly_user');
    return data ? JSON.parse(data) : null;
  }

  getUserProfile() {
    const data = localStorage.getItem('sproutly_profile');
    return data ? JSON.parse(data) : null;
  }

  logout(): void {
    localStorage.removeItem('sproutly_user');
    localStorage.removeItem('sproutly_profile');
  }
}