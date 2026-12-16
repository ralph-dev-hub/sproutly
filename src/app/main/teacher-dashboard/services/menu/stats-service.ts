import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject } from 'rxjs';

export interface DashboardStats {
  classes: number;
  students: number;
  notes: number;
  notices: number;
}

@Injectable({
  providedIn: 'root',
})
export class StatsService {
  private http = inject(HttpClient);
  private refreshSubject = new Subject<void>();

  readonly refresh$ = this.refreshSubject.asObservable();

  // Replace with your stats endpoint URL
  private statsUrl = 'http://localhost/sproutly-api/teacher/menu/get_stats.php';

  getStats(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(this.statsUrl);
  }

  triggerRefresh(): void {
    this.refreshSubject.next();
  }
}