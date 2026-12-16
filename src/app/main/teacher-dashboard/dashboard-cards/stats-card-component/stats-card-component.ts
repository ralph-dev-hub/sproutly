import {
  Component,
  OnInit,
  DestroyRef,
  inject,
  HostListener,
  signal,
  ChangeDetectorRef,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { merge, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { StatsService, DashboardStats } from './../../services/menu/stats-service';

@Component({
  selector: 'app-stats-card-component',
  standalone: true,
  imports: [],
  styleUrl: './stats-card-component.css',
  templateUrl: './stats-card-component.html',
})
export class StatsCardComponent implements OnInit {
  private statsService = inject(StatsService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  statsSignal = signal<DashboardStats>({
    classes: 0,
    students: 0,
    notes: 0,
    notices: 0,
  });

  // Keep `stats` getter in case your HTML template reads `stats.students`, `stats.classes`, etc.
  get stats(): DashboardStats {
    return this.statsSignal();
  }

  isLoading = true;
  errorMessage = '';

  private readonly pollIntervalMs = 15000;

  ngOnInit(): void {
    this.startLiveStats();
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (document.visibilityState === 'visible') {
      this.loadStats(false);
    }
  }

  private startLiveStats(): void {
    merge(
      timer(0, this.pollIntervalMs),
      this.statsService.refresh$
    )
      .pipe(
        switchMap(() => {
          const showSpinner = !this.hasAnyStats();
          if (showSpinner) {
            this.isLoading = true;
          }
          return this.statsService.getStats();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          this.statsSignal.set({
            classes: Number(data?.classes ?? 0),
            students: Number(data?.students ?? 0),
            notes: Number(data?.notes ?? 0),
            notices: Number(data?.notices ?? 0),
          });
          this.errorMessage = '';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error fetching stats:', err);
          if (!this.hasAnyStats()) {
            this.errorMessage = 'Could not load live statistics.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  loadStats(showSpinner = true): void {
    if (showSpinner) {
      this.isLoading = true;
    }
    this.errorMessage = '';

    this.statsService
      .getStats()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.statsSignal.set({
            classes: Number(data?.classes ?? 0),
            students: Number(data?.students ?? 0),
            notes: Number(data?.notes ?? 0),
            notices: Number(data?.notices ?? 0),
          });
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error fetching stats:', err);
          this.errorMessage = 'Could not load live statistics.';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  private hasAnyStats(): boolean {
    const s = this.statsSignal();
    return s.classes > 0 || s.students > 0 || s.notes > 0 || s.notices > 0;
  }
}