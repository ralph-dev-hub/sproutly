import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface AttendanceStudent {
  id: string;
  rollNo: string;
  name: string;
  className: string;
  section: string;
  totalDays: number;
  presentDays: number;
  is_present: boolean;
  savedStatus?: 'Present' | 'Absent' | 'Late' | 'Unmarked' | string;
}

export interface DayAttendanceCell {
    date: string;
    code: 'P' | 'A' | 'U' | string;
    label: 'Present' | 'Absent' | 'Unmarked' | string;
    status: 'Present' | 'Absent' | 'Unmarked' | string;
  }

  export interface AttendanceSheetStudent {
    id: string;
    rollNo: string;
    name: string;
    className: string;
    section: string;
    presentDays: number;
    absentDays: number;
    termExpected: number;
    attendancePct: number;
    last5Days: DayAttendanceCell[];
  }

  export interface AttendanceSheetResponse {
    dates: string[];
    termDays: number;
    students: AttendanceSheetStudent[];
  }

export interface ClassSectionGroup {
  class: string;
  section: string;
}

export interface RosterResponse {
  hasExistingForDate: boolean;
  students: AttendanceStudent[];
}

export interface SaveAttendancePayload {
  class: string;
  section: string;
  date: string;
  records: Array<{
    student_id: string;
    is_present: boolean;
  }>;
}

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost/sproutly-api/teacher/students/attendance_api.php';

  getClassFilters(): Observable<{ groups: ClassSectionGroup[] }> {
    const params = new HttpParams().set('action', 'filters');
    return this.http.get<{ groups: ClassSectionGroup[] }>(this.apiUrl, { params });
  }

  getRoster(className: string, section: string, date: string): Observable<RosterResponse> {
    const params = new HttpParams()
      .set('action', 'roster')
      .set('class', className)
      .set('section', section)
      .set('date', date);

    return this.http.get<RosterResponse>(this.apiUrl, { params });
  }

  saveAttendance(payload: SaveAttendancePayload): Observable<{ savedCount: number }> {
    const params = new HttpParams().set('action', 'save');
    return this.http.post<{ savedCount: number }>(this.apiUrl, payload, { params });
  }

  getSheet(
    className: string,
    section: string,
    date: string,
    termDays = 60
  ): Observable<AttendanceSheetResponse> {
    const params = new HttpParams()
      .set('action', 'sheet')
      .set('class', className)
      .set('section', section)
      .set('date', date)
      .set('termDays', String(termDays || 60));

    return this.http.get<AttendanceSheetResponse>(this.apiUrl, { params });
  }
}