

import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ReminderItem {
  s_no?: number;
  id: number;
  message?: string;
  text?: string;
  status?: string;
  type?: 'check' | 'info' | string;
}

@Injectable({
  providedIn: 'root',
})
export class RemindersService {
  private http = inject(HttpClient);
  private refreshSubject = new Subject<void>();

  readonly refresh$ = this.refreshSubject.asObservable();

  // Replace with your reminders endpoint URL if different
  private apiUrl = 'http://localhost/sproutly-api/teacher/menu/reminders_api.php';

  getReminders(): Observable<ReminderItem[]> {
    return this.http.get<ReminderItem[]>(this.apiUrl).pipe(
      map((items) =>
        (Array.isArray(items) ? items : []).map((item) => this.normalizeReminder(item))
      )
    );
  }

  addReminder(message: string, type: 'check' | 'info' = 'check'): Observable<ReminderItem> {
    return this.http
      .post<ReminderItem>(this.apiUrl, {
        message,
        text: message,
        status: type,
        type,
      })
      .pipe(map((created) => this.normalizeReminder(created)));
  }

  deleteReminder(id: number): Observable<unknown> {
    return this.http.delete(`${this.apiUrl}?id=${encodeURIComponent(String(id))}`);
  }

  triggerRefresh(): void {
    this.refreshSubject.next();
  }

  private normalizeReminder(item: ReminderItem): ReminderItem {
    const resolvedText = item.text ?? item.message ?? '';
    const resolvedType = item.type ?? item.status ?? 'check';
    return {
      ...item,
      id: Number(item.id),
      message: item.message ?? resolvedText,
      text: resolvedText,
      status: item.status ?? resolvedType,
      type: resolvedType,
    };
  }
}