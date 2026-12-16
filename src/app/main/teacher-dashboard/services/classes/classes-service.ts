import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, Subject, map } from 'rxjs';

export interface ClassSubject {
  s_no?: number;
  subject_id: string;
  subject_name: string;
  class_id: string;
}

export interface AddClassSubjectPayload {
  class_id: string;
  subject_name: string;
  subject_id?: string;
}

export interface StudentSubjectEnrollment {
  s_no?: number | null;
  student_id: string;
  subject_id: string;
  term_id?: string;
  status: 'active' | 'dropped' | 'completed' | string;
  enrolled_date?: string;
  created_at?: string;
}

export interface ClassStudent {
  s_no?: number | null;
  id: string;
  student_id?: string;
  fname?: string;
  lname?: string;
  full_name: string;
  gender?: string;
  class_id: string;
  dob?: string;
  address?: string;
  reg_date?: string;
  subjects?: StudentSubjectEnrollment[];
  status: string;
}

export interface SchoolClass {
  id: string;
  class_id?: string;
  s_no?: number;
  name: string;
  className: string;
  section: string;
  capacity: number;
  fees: number;
  code: string;
  level: string;
  room: string;
  studentCount: number;
  scheduleSummary: string;
  status: 'Active' | 'Full' | 'Inactive';
  subjects?: ClassSubject[];
  students?: ClassStudent[];
}

export interface ClassPayload {
  id?: string;
  class_id?: string;
  s_no?: number;
  className: string;
  section: string;
  capacity: number;
  fees?: number;
}

@Injectable({
  providedIn: 'root',
})
export class ClassesService {
  private http = inject(HttpClient);
  private refreshSubject = new Subject<void>();
  readonly refresh$ = this.refreshSubject.asObservable();

  private apiUrl = 'http://localhost/sproutly-api/teacher/classes/classes_api.php';
  private classDetailApiUrl = 'http://localhost/sproutly-api/teacher/classes/class_detail.php';

  triggerRefresh(): void {
    this.refreshSubject.next();
  }

  getClasses(): Observable<SchoolClass[]> {
    return this.http.get<SchoolClass[]>(this.apiUrl);
  }

  getClassById(classId: string): Observable<SchoolClass> {
    const params = new HttpParams().set('class_id', classId);
    return this.http.get<SchoolClass>(this.apiUrl, { params }).pipe(
      map((item) => ({
        ...item,
        id: item.class_id || item.id || classId,
        class_id: item.class_id || item.id || classId,
        subjects: Array.isArray(item.subjects) ? item.subjects : [],
        students: Array.isArray(item.students)
          ? item.students.map((student) => ({
              ...student,
              subjects: Array.isArray(student.subjects) ? student.subjects : [],
            }))
          : [],
      }))
    );
  }

  addSubjectToClass(payload: AddClassSubjectPayload): Observable<ClassSubject> {
    const body: AddClassSubjectPayload = {
      class_id: payload.class_id.trim(),
      subject_name: payload.subject_name.trim(),
    };
    const customSubjectId = payload.subject_id?.trim();
    if (customSubjectId) {
      body.subject_id = customSubjectId;
    }
    return this.http.post<ClassSubject>(this.classDetailApiUrl, body);
  }

  createClass(payload: ClassPayload): Observable<SchoolClass> {
    return this.http.post<SchoolClass>(this.apiUrl, payload);
  }

  updateClass(payload: ClassPayload): Observable<SchoolClass> {
    return this.http.put<SchoolClass>(this.apiUrl, payload);
  }

  deleteClass(id: string): Observable<{ deleted: boolean; id: string; class_id?: string }> {
    return this.http.delete<{ deleted: boolean; id: string; class_id?: string }>(
      `${this.apiUrl}?id=${encodeURIComponent(id)}`
    );
  }
}

export { ClassesService as SchoolClassService };