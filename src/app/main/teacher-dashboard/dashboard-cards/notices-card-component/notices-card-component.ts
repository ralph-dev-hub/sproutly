import {
  Component,
  OnInit,
  DestroyRef,
  inject,
  HostListener,
  signal,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { merge, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { NoticesService, NoticeItem } from '../../services/menu/notices-service';

@Component({
  selector: 'app-notices-card-component',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styleUrl: './notices-card-component.css',
  templateUrl: './notices-card-component.html',
})
export class NoticesCardComponent implements OnInit {
  private noticesService = inject(NoticesService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  noticesSignal = signal<NoticeItem[]>([]);

  // Keeps compatibility if your template references `notices` directly
  get notices(): NoticeItem[] {
    return this.noticesSignal();
  }

  isLoading = true;
  errorMessage = '';

  private readonly pollIntervalMs = 20000;

  ngOnInit(): void {
    this.startLiveNotices();
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (document.visibilityState === 'visible') {
      this.loadNotices(false);
    }
  }

  private startLiveNotices(): void {
    merge(
      timer(0, this.pollIntervalMs),
      this.noticesService.refresh$
    )
      .pipe(
        switchMap(() => {
          const showSpinner = this.noticesSignal().length === 0;
          if (showSpinner) {
            this.isLoading = true;
          }
          return this.noticesService.getNotices();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          this.noticesSignal.set(Array.isArray(data) ? data : []);
          this.errorMessage = '';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error fetching notices:', err);
          if (this.noticesSignal().length === 0) {
            this.errorMessage = 'Could not load notices.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  loadNotices(showSpinner = true): void {
    if (showSpinner) {
      this.isLoading = true;
    }
    this.errorMessage = '';

    this.noticesService
      .getNotices()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.noticesSignal.set(Array.isArray(data) ? data : []);
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error fetching notices:', err);
          this.errorMessage = 'Could not load notices.';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }
}