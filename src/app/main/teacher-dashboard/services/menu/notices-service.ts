


import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';
import { map } from 'rxjs/operators';

export interface NoticeItem {
  s_no?: number;
  id?: number | string;
  sender_id?: string;
  editor_id?: string;
  title: string;
  body: string;
  file?: string | null;
  importance?: string;
  timestamp?: string;
  role?: string;
  class?: string;

  // Template display fields
  color?: string;
  date?: string;
  sender?: string;
}

@Injectable({
  providedIn: 'root',
})
export class NoticesService {
  private http = inject(HttpClient);
  private refreshSubject = new Subject<void>();

  readonly refresh$ = this.refreshSubject.asObservable();

  private apiUrl = 'http://localhost/sproutly-api/teacher/menu/get_notices.php';

  getNotices(): Observable<NoticeItem[]> {
    return this.http.get<NoticeItem[]>(this.apiUrl).pipe(
      map((items) =>
        (Array.isArray(items) ? items : []).map((item) => this.normalizeNotice(item))
      )
    );
  }

  triggerRefresh(): void {
    this.refreshSubject.next();
  }

  private normalizeNotice(item: NoticeItem): NoticeItem {
    const importance = (item.importance || '').toLowerCase();
    const mappedColor =
      item.color ||
      (importance === 'high' || importance === 'urgent'
        ? 'dot-red'
        : importance === 'medium' || importance === 'warning'
        ? 'dot-amber'
        : 'dot-green');

    return {
      ...item,
      color: mappedColor,
      date: item.date || item.timestamp || '',
      sender: item.sender || item.sender_id || item.role || 'Admin',
    };
  }
}