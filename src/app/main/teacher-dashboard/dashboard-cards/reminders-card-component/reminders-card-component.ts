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
import { RemindersService, ReminderItem } from './../../services/menu/reminders-service';
import { StatsService } from './../../services/menu/stats-service';

@Component({
  selector: 'app-reminders-card-component',
  standalone: true,
  imports: [FormsModule, CommonModule],
  styleUrl: './reminders-card-component.css',
  templateUrl: './reminders-card-component.html',
})
export class RemindersCardComponent implements OnInit {
  private remindersService = inject(RemindersService);
  private statsService = inject(StatsService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  newReminderText = '';
  newReminderType: 'check' | 'info' = 'check';
  showReminderInput = false;
  isLoading = true;
  errorMessage = '';

  remindersSignal = signal<ReminderItem[]>([]);

  get reminders(): ReminderItem[] {
    return this.remindersSignal();
  }

  private readonly pollIntervalMs = 20000;

  ngOnInit(): void {
    this.startLiveReminders();
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (document.visibilityState === 'visible') {
      this.loadReminders(false);
    }
  }

  private startLiveReminders(): void {
    merge(
      timer(0, this.pollIntervalMs),
      this.remindersService.refresh$
    )
      .pipe(
        switchMap(() => {
          const showSpinner = this.remindersSignal().length === 0;
          if (showSpinner) {
            this.isLoading = true;
          }
          return this.remindersService.getReminders();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          this.remindersSignal.set(Array.isArray(data) ? data : []);
          this.errorMessage = '';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading reminders:', err);
          if (this.remindersSignal().length === 0) {
            this.errorMessage = 'Could not load reminders.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  loadReminders(showSpinner = true): void {
    if (showSpinner) {
      this.isLoading = true;
    }
    this.errorMessage = '';

    this.remindersService
      .getReminders()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.remindersSignal.set(Array.isArray(data) ? data : []);
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading reminders:', err);
          this.errorMessage = 'Could not load reminders.';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  addReminder(): void {
    const trimmed = this.newReminderText.trim();
    if (!trimmed) {
      this.showReminderInput = !this.showReminderInput;
      this.cdr.markForCheck();
      return;
    }

    this.errorMessage = '';
    this.remindersService
      .addReminder(trimmed, this.newReminderType)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (created) => {
          this.remindersSignal.update((current) => [created, ...current]);
          this.newReminderText = '';
          this.newReminderType = 'check';
          this.showReminderInput = false;
          this.errorMessage = '';
          this.cdr.markForCheck();
          this.statsService.triggerRefresh();
        },
        error: (err) => {
          console.error('Error adding reminder:', err);
          this.errorMessage = 'Could not save reminder.';
          this.cdr.markForCheck();
        },
      });
  }

  deleteReminder(id: number): void {
    this.errorMessage = '';
    this.remindersService
      .deleteReminder(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.remindersSignal.update((current) => current.filter((item) => item.id !== id));
          this.cdr.markForCheck();
          this.statsService.triggerRefresh();
        },
        error: (err) => {
          console.error('Error deleting reminder:', err);
          this.errorMessage = 'Could not delete reminder.';
          this.cdr.markForCheck();
        },
      });
  }
}