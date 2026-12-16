import { Component, OnInit, inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface TimetablePeriod {
  id: number;
  periodStart: string;
  periodEnd: string;
  subject: string;
  teacher?: string;
}

export type DayOfWeek = 'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY';

export type TimetableScheduleMap = Record<
  string, // `${className}__${section}`
  Record<DayOfWeek, TimetablePeriod[]>
>;

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-timetable-page',
  styleUrl: './timetable-page.css',
  templateUrl: './timetable-page.html',
})
export class TimetablePage implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'sproutly_timetable_schedules';

  readonly days: DayOfWeek[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'];
  readonly classes = ['Form 5', 'Form 4', 'Form 3', 'Form 2', 'Form 1'];
  readonly sections = ['A', 'B', 'C'];

  selectedClass = 'Form 5';
  selectedSection = 'A';

  // Displayed heading state (updates when Find is clicked)
  activeClass = 'Form 5';
  activeSection = 'A';
  dayIndex = 0; // 0 => MONDAY

  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  // Optional quick add period form state
  showAddPeriod = false;
  newPeriod = {
    periodStart: '08:00',
    periodEnd: '08:40',
    subject: '',
  };

  schedules: TimetableScheduleMap = {
    'Form 5__A': {
      MONDAY: [
        { id: 1, periodStart: '08:00', periodEnd: '08:40', subject: 'Pure Mathematics' },
        { id: 2, periodStart: '08:40', periodEnd: '09:20', subject: 'Physics' },
        { id: 3, periodStart: '09:20', periodEnd: '10:00', subject: 'Chemistry' },
        { id: 4, periodStart: '10:20', periodEnd: '11:00', subject: 'Biology' },
        { id: 5, periodStart: '11:00', periodEnd: '11:40', subject: 'English Literature' },
      ],
      TUESDAY: [
        { id: 6, periodStart: '08:00', periodEnd: '08:40', subject: 'Physics' },
        { id: 7, periodStart: '08:40', periodEnd: '09:20', subject: 'Pure Mathematics' },
        { id: 8, periodStart: '09:20', periodEnd: '10:00', subject: 'Computer Science' },
      ],
      WEDNESDAY: [
        { id: 9, periodStart: '08:00', periodEnd: '08:40', subject: 'Chemistry' },
        { id: 10, periodStart: '08:40', periodEnd: '09:20', subject: 'Biology' },
        { id: 11, periodStart: '09:20', periodEnd: '10:00', subject: 'Pure Mathematics' },
      ],
      THURSDAY: [
        { id: 12, periodStart: '08:00', periodEnd: '08:40', subject: 'English Literature' },
        { id: 13, periodStart: '08:40', periodEnd: '09:20', subject: 'Physics' },
        { id: 14, periodStart: '09:20', periodEnd: '10:00', subject: 'Chemistry' },
      ],
      FRIDAY: [
        { id: 15, periodStart: '08:00', periodEnd: '08:40', subject: 'Pure Mathematics' },
        { id: 16, periodStart: '08:40', periodEnd: '09:20', subject: 'Biology' },
        { id: 17, periodStart: '09:20', periodEnd: '10:00', subject: 'Computer Science' },
      ],
    },
  };

  constructor() {
    afterNextRender(() => {
      this.loadFromStorage();
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.loadFromStorage();
    }
  }

  getPeriodsForDay(day: string): TimetablePeriod[] {
    const key = `${this.activeClass}__${this.activeSection}`;
    return this.schedules[key]?.[day as DayOfWeek] ?? [];
  }

  removePeriodForDay(day: string, periodId: number): void {
    const key = `${this.activeClass}__${this.activeSection}`;
    const validDay = day as DayOfWeek;
    const dayList = this.schedules[key]?.[validDay] ?? [];

    this.schedules = {
      ...this.schedules,
      [key]: {
        ...this.schedules[key],
        [validDay]: dayList.filter((item) => item.id !== periodId),
      },
    };

    this.persistSchedules();
  }

  get currentDay(): DayOfWeek {
    return this.days[this.dayIndex] ?? 'MONDAY';
  }

  get currentPeriods(): TimetablePeriod[] {
    const key = `${this.activeClass}__${this.activeSection}`;
    return this.schedules[key]?.[this.currentDay] ?? [];
  }

  findTimetable(): void {
    this.activeClass = this.selectedClass;
    this.activeSection = this.selectedSection;
    this.statusMessage = '';
    this.ensureGroupExists(this.activeClass, this.activeSection);
  }

  prevDay(): void {
    this.dayIndex = (this.dayIndex - 1 + this.days.length) % this.days.length;
  }

  nextDay(): void {
    this.dayIndex = (this.dayIndex + 1) % this.days.length;
  }

  toggleAddPeriod(): void {
    this.showAddPeriod = !this.showAddPeriod;
    this.statusMessage = '';
  }

  addPeriod(): void {
    const start = this.newPeriod.periodStart.trim();
    const end = this.newPeriod.periodEnd.trim();
    const subject = this.newPeriod.subject.trim();

    if (!start || !end || !subject) {
      this.setStatus('Please enter Period start, Period end, and Subject.', 'error');
      return;
    }

    this.ensureGroupExists(this.activeClass, this.activeSection);
    const key = `${this.activeClass}__${this.activeSection}`;
    const day = this.currentDay;

    const created: TimetablePeriod = {
      id: Date.now(),
      periodStart: start,
      periodEnd: end,
      subject,
    };

    const existingDayList = this.schedules[key][day] ?? [];
    this.schedules = {
      ...this.schedules,
      [key]: {
        ...this.schedules[key],
        [day]: [...existingDayList, created],
      },
    };

    this.newPeriod.subject = '';
    this.showAddPeriod = false;
    this.persistSchedules();
    this.setStatus(`Added "${subject}" to ${this.activeClass} ${this.activeSection} (${day}).`, 'success');
  }

  removePeriod(periodId: number): void {
    const key = `${this.activeClass}__${this.activeSection}`;
    const day = this.currentDay;
    const dayList = this.schedules[key]?.[day] ?? [];

    this.schedules = {
      ...this.schedules,
      [key]: {
        ...this.schedules[key],
        [day]: dayList.filter((item) => item.id !== periodId),
      },
    };

    this.persistSchedules();
  }

  private ensureGroupExists(className: string, section: string): void {
    const key = `${className}__${section}`;
    if (this.schedules[key]) {
      return;
    }

    this.schedules = {
      ...this.schedules,
      [key]: {
        MONDAY: [],
        TUESDAY: [],
        WEDNESDAY: [],
        THURSDAY: [],
        FRIDAY: [],
      },
    };
  }

  private setStatus(msg: string, type: 'success' | 'error'): void {
    this.statusMessage = msg;
    this.statusType = type;
  }

  private loadFromStorage(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') {
          this.schedules = parsed;
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }

  private persistSchedules(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.schedules));
    } catch {
      // Ignore storage errors
    }
  }
}
