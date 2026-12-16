import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StudentClassDetails {
  class_id: string;
  id?: string;
  name: string;
  className: string;
  class?: string;
  section: string;
  capacity?: number | null;
  level?: string;
  room?: string;
  scheduleSummary?: string;
}

export interface StudentSubjectItem {
  s_no?: number | null;
  subject_id: string;
  subject_name: string;
  class_id: string;
}

export interface StudentRecord {
  s_no?: number | null;
  id: string;
  fname: string;
  lname: string;
  name?: string;
  gender: string;
  class_id?: string;
  classId?: string;
  class: string;
  section: string;
  gradeClass?: string;
  dob: string;
  address: string;
  public_token?: string;
  publicToken?: string;
  reg_date: string;
  classDetails?: StudentClassDetails | null;
  subjects?: StudentSubjectItem[];
}

export interface StudentDetailsResponse {
  student: StudentRecord;
  classDetails?: StudentClassDetails | null;
  subjects?: StudentSubjectItem[];
  feedback: StudentFeedback[];
}

export interface ImportStudentsResponse {
  importedCount: number;
  defaultPassword?: string;
  students: StudentRecord[];
}

export interface StudentFeedback {
  id: number;
  s_no?: number;
  sender_id?: string;
  receiver_id?: string;
  studentId: string;
  studentName: string;
  comment: string;
  msg?: string;
  timestamp?: string;
  date: string;
}

export interface CreateFeedbackPayload {
  sender_id?: string;
  receiver_id: string;
  studentId: string;
  studentName: string;
  comment: string;
  msg: string;
}

@Injectable({
  providedIn: 'root',
})
export class StudentsService {
  private http = inject(HttpClient);

  private apiBaseUrl = 'http://localhost/sproutly-api/teacher/students';

  getStudents(): Observable<StudentRecord[]> {
    return this.http.get<StudentRecord[]>(`${this.apiBaseUrl}/students_api.php?action=students`);
  }

  addStudent(student: StudentRecord): Observable<StudentRecord> {
    return this.http.post<StudentRecord>(`${this.apiBaseUrl}/students_api.php?action=students`, student);
  }

  deleteStudent(id: string): Observable<{ deleted: boolean; id: string }> {
    return this.http.delete<{ deleted: boolean; id: string }>(
      `${this.apiBaseUrl}/students_api.php?action=students&id=${encodeURIComponent(id)}`
    );
  }

  getFeedback(): Observable<StudentFeedback[]> {
    return this.http.get<StudentFeedback[]>(`${this.apiBaseUrl}/students_api.php?action=feedback`);
  }

  addFeedback(payload: CreateFeedbackPayload): Observable<StudentFeedback> {
    return this.http.post<StudentFeedback>(`${this.apiBaseUrl}/students_api.php?action=feedback`, payload);
  }

  importStudentsFile(
    file: File,
    meta: {
      class: string;
      class_id?: string;
      section?: string;
      gender?: string;
      dob?: string;
      address?: string;
      reg_date?: string;
      idPrefix?: string;
    }
  ): Observable<ImportStudentsResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('class', meta.class);
    formData.append('section', meta.section ?? '');
    formData.append('gender', meta.gender ?? '');
    formData.append('dob', meta.dob ?? '');
    formData.append('address', meta.address ?? '');
    formData.append('reg_date', meta.reg_date ?? '');
    formData.append('idPrefix', meta.idPrefix ?? 'STU');

    return this.http.post<ImportStudentsResponse>(`${this.apiBaseUrl}/students_api.php?action=import`, formData);
  }

  getStudentDetailsByToken(token: string): Observable<StudentDetailsResponse> {
    const params = new HttpParams().set('token', token.trim());
    return this.http.get<StudentDetailsResponse>(
      `${this.apiBaseUrl}/student-details.php`,
      { params }
    );
  }
}