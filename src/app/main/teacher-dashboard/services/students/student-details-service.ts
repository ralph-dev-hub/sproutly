import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface StudentSubjectItem {
  s_no?: number | null;
  subject_id: string;
  subject_name: string;
  class_id: string;
}

export interface StudentClassDetails {
  class_id: string;
  id?: string;
  name: string;
  className?: string;
  class?: string;
  section?: string;
  capacity?: number | null;
  level?: string;
  room?: string;
  scheduleSummary?: string;
}

export interface StudentRecord {
  s_no?: number | null;
  id: string;
  public_token?: string;
  publicToken?: string;
  fname?: string;
  lname?: string;
  name: string;
  gender?: string;
  class_id?: string;
  classId?: string;
  class?: string;
  section?: string;
  gradeClass?: string;
  dob?: string;
  address?: string;
  reg_date?: string;
  classDetails?: StudentClassDetails | null;
  subjects?: StudentSubjectItem[];
}

export interface StudentFeedback {
  id: number;
  s_no?: number;
  sender_id: string;
  receiver_id: string;
  studentId?: string;
  studentName?: string;
  comment: string;
  msg?: string;
  timestamp: string;
  date?: string;
}

export interface AttendanceRecord {
  date: string;
  status: 'Present' | 'Absent' | 'Late';
  remark: string;
}

export interface PortalNotice {
  id: string;
  title: string;
  body: string;
  timestamp: string;
  highlight?: boolean;
}

export interface StudentDetailsResponse {
  student: StudentRecord;
  classDetails: StudentClassDetails | null;
  subjects: StudentSubjectItem[];
  attendance?: AttendanceRecord[];
  attendanceSummary?: {
    presentCount: number;
    absentCount: number;
  };
  notices?: PortalNotice[];
  feedback: StudentFeedback[];
}

export interface CreateFeedbackPayload {
  sender_id: string;
  receiver_id: string;
  studentId: string;
  studentName: string;
  comment: string;
  msg: string;
}

@Injectable({
  providedIn: 'root',
})
export class StudentDetailsService {
  private http = inject(HttpClient);

  private apiUrl = 'http://localhost/sproutly-api/teacher/students/student_details.php';
  private feedbackApiUrl = 'http://localhost/sproutly-api/teacher/students/feedback_api.php';

  getStudentDetailsByToken(token: string): Observable<StudentDetailsResponse> {
    const params = new HttpParams().set('token', token.trim());
    return this.http.get<StudentDetailsResponse>(this.apiUrl, { params });
  }

  getStudentDetailsById(studentId: string): Observable<any> {
    const params = new HttpParams()
      .set('action', 'students')
      .set('id', studentId.trim());
  
    return this.http.get<any>(this.apiUrl, { params });
  }

  addFeedback(payload: CreateFeedbackPayload): Observable<StudentFeedback> {
    return this.http.post<StudentFeedback>(this.feedbackApiUrl, payload);
  }
}