import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type UserRole = 'admin' | 'student' | 'teacher';

export interface CreateUserPayload {
  id: string;
  email: string;
  password: string;
  role: UserRole;
  theme?: 'light' | 'dark';

  fname: string;
  lname: string;
  gender: string;
  phone?: string;
  address: string;

  class_id?: string;
  dob?: string;
  reg_date?: string;

  ssn?: string;
  subject?: string;
  dateengaged?: string;
}

export interface AddUserResponse {
  status: string;
  message: string;
  user?: {
    id: string;
    email: string;
    role: UserRole;
    theme: 'light' | 'dark';
    fname: string;
    lname: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  private apiUrl = 'http://localhost/sproutly-api/add_user.php';

  constructor(private http: HttpClient) {}

  addUser(payload: CreateUserPayload): Observable<AddUserResponse> {
    return this.http.post<AddUserResponse>(`${this.apiUrl}`, payload);
  }
}