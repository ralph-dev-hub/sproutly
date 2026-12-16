import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  AttendanceService,
  AttendanceStudent,
  ClassSectionGroup,
} from './../../services/students/attendance-service';

export type { AttendanceStudent };
type AttendanceTab = 'take' | 'show';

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
  last5PresentCount?: number;
  termExpected: number;
  attendancePct: number;
  last5Days: DayAttendanceCell[];
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-attendance-page',
  styleUrl: './attendance-page.css',
  templateUrl: './attendance-page.html',
})
export class AttendancePage implements OnInit {
  private attendanceService = inject(AttendanceService);
  private cdr = inject(ChangeDetectorRef);

  readonly Math = Math;
  pageSize = 10;
  takePage = 1;
  sheetPage = 1;

  activeTab: AttendanceTab = 'take';

  groups: ClassSectionGroup[] = [];
  classes: string[] = [];

  // Take Attendance filters
  takeClass = '';
  takeSection = '';
  takeDate = this.getTodayDate();
  takeStatusFilter: 'ALL' | 'Present' | 'Absent' = 'ALL';
  showClass = '';
  showSection = '';
  showDate = this.getTodayDate();
  termExpectedDays = 60;

  sheetDates: string[] = [];
  sheetStudents: AttendanceSheetStudent[] = [];



  isLoadingTake = false;
  isLoadingShow = false;
  isSaving = false;

  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  takeStudents: AttendanceStudent[] = [];
  showStudentList: AttendanceStudent[] = [];



  ngOnInit(): void {
    this.loadFilters();
  }

  private loadFilters(): void {
    this.attendanceService.getClassFilters().subscribe({
      next: (res) => {
        this.groups = Array.isArray(res?.groups) ? res.groups : [];
        this.classes = Array.from(new Set(this.groups.map((g) => g.class)));

        if (this.classes.length > 0) {
          this.takeClass = this.classes[0];
          const takeSecs = this.getSectionsForClass(this.takeClass);
          this.takeSection = takeSecs[0] ?? '';

          this.showClass = this.classes[0];
          const showSecs = this.getSectionsForClass(this.showClass);
          this.showSection = showSecs[0] ?? '';

          this.findTakeStudents();
          this.findAttendanceSheet();
        }
        this.cdr.markForCheck();
      },
      error: (err) => {
        console.error('Error loading class filters:', err);
        this.setStatus('Could not load classes and sections from database.', 'error');
        this.cdr.markForCheck();
      },
    });
  }
  get takeTotalPages(): number {
    return Math.max(1, Math.ceil(this.takeStudentList.length / this.pageSize));
  }

  get takePageNumbers(): number[] {
    return Array.from({ length: this.takeTotalPages }, (_, i) => i + 1);
  }

  get pagedTakeStudents(): AttendanceStudent[] {
    const start = (this.takePage - 1) * this.pageSize;
    return this.takeStudentList.slice(start, start + this.pageSize);
  }

  setTakePage(page: number): void {
    this.takePage = Math.min(Math.max(1, page), this.takeTotalPages);
  }

  get sheetTotalPages(): number {
    return Math.max(1, Math.ceil(this.sheetStudents.length / this.pageSize));
  }

  get sheetPageNumbers(): number[] {
    return Array.from({ length: this.sheetTotalPages }, (_, i) => i + 1);
  }

  get pagedSheetStudents(): AttendanceSheetStudent[] {
    const start = (this.sheetPage - 1) * this.pageSize;
    return this.sheetStudents.slice(start, start + this.pageSize);
  }

  setSheetPage(page: number): void {
    this.sheetPage = Math.min(Math.max(1, page), this.sheetTotalPages);
  }

  get takeSections(): string[] {
    return this.getSectionsForClass(this.takeClass);
  }

  get showSections(): string[] {
    return this.getSectionsForClass(this.showClass);
  }

  private getSectionsForClass(cls: string): string[] {
    return Array.from(
      new Set(
        this.groups
          .filter((g) => g.class === cls && g.section)
          .map((g) => g.section)
      )
    );
  }

  onTakeClassChange(): void {
    const secs = this.takeSections;
    this.takeSection = secs[0] ?? '';
  }

  onShowClassChange(): void {
    const secs = this.showSections;
    this.showSection = secs[0] ?? '';
  }

  get takeStudentList(): AttendanceStudent[] {
    if (this.takeStatusFilter === 'ALL') {
      return this.takeStudents;
    }
    if (this.takeStatusFilter === 'Present') {
      return this.takeStudents.filter((s) => s.is_present);
    }
    return this.takeStudents.filter((s) => !s.is_present);
  }

  get allSelectedPresent(): boolean {
    return (
      this.takeStudents.length > 0 &&
      this.takeStudents.every((student) => student.is_present)
    );
  }

  get presentCount(): number {
    return this.takeStudents.filter((s) => s.is_present).length;
  }

  get absentCount(): number {
    return this.takeStudents.filter((s) => !s.is_present).length;
  }

  selectTab(tab: AttendanceTab): void {
    this.activeTab = tab;
    this.statusMessage = '';
  }

  findTakeStudents(): void {
    if (!this.takeClass) {
      this.setStatus('Please select a class.', 'error');
      return;
    }

    this.isLoadingTake = true;
    this.statusMessage = '';

    this.attendanceService
      .getRoster(this.takeClass, this.takeSection, this.takeDate)
      .subscribe({
        next: (res) => {
          this.takeStudents = Array.isArray(res?.students) ? res.students : [];
          this.isLoadingTake = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading attendance roster:', err);
          this.isLoadingTake = false;
          this.setStatus('Could not load student roster from database.', 'error');
          this.cdr.markForCheck();
        },
      });
  }

  cycleTakeStatusFilter(): void {
    const order: Array<'ALL' | 'Present' | 'Absent'> = ['ALL', 'Present', 'Absent'];
    const idx = order.indexOf(this.takeStatusFilter);
    this.takeStatusFilter = order[(idx + 1) % order.length];
  }

  /** Marks every learner in the loaded class/section as present so teacher can uncheck absentees */
  selectAllPresent(): void {
    this.takeStudents = this.takeStudents.map((student) => ({
      ...student,
      is_present: true,
    }));
    this.cdr.markForCheck();
  }

  toggleAllPresent(checked: boolean): void {
    this.takeStudents = this.takeStudents.map((student) => ({
      ...student,
      is_present: checked,
    }));
    this.cdr.markForCheck();
  }

  onStudentPresentChange(studentId: string, isPresent: boolean): void {
    this.takeStudents = this.takeStudents.map((student) =>
      student.id === studentId ? { ...student, is_present: isPresent } : student
    );
  }

  getAttendancePercentage(student: AttendanceStudent): string {
    if (!student.totalDays) {
      return '0%';
    }
    return `${Math.round((student.presentDays / student.totalDays) * 100)}%`;
  }

  saveAttendance(): void {
    if (this.takeStudents.length === 0) {
      this.setStatus('No students found for the selected Class and Section.', 'error');
      return;
    }

    this.isSaving = true;
    this.statusMessage = '';

    this.attendanceService
      .saveAttendance({
        class: this.takeClass,
        section: this.takeSection,
        date: this.takeDate,
        records: this.takeStudents.map((s) => ({
          student_id: s.id,
          is_present: Boolean(s.is_present),
        })),
      })
      .subscribe({
        next: (res) => {
          this.isSaving = false;
          this.setStatus(
            `Attendance saved for ${res.savedCount} student(s) in ${this.takeClass}${this.takeSection ? ' - ' + this.takeSection : ''
            } (${this.takeDate}).`,
            'success'
          );
          // Refresh cumulative day counts and sync Show Attendance tab
          this.findTakeStudents();
          this.showClass = this.takeClass;
          this.showSection = this.takeSection;
          this.showDate = this.takeDate;
          this.findAttendanceSheet();
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error saving attendance:', err);
          this.isSaving = false;
          const msg = err?.error?.error || 'Failed to save attendance to database.';
          this.setStatus(msg, 'error');
          this.cdr.markForCheck();
        },
      });
  }

  getRecordedStatusForDate(student: AttendanceStudent): string {
    return student.savedStatus || (student.is_present ? 'Present' : 'Unmarked');
  }

  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  private setStatus(msg: string, type: 'success' | 'error'): void {
    this.statusMessage = msg;
    this.statusType = type;
  }

  findAttendanceSheet(): void {
    if (!this.showClass) {
      return;
    }

    const expected = Math.max(1, Number(this.termExpectedDays) || 60);
    this.termExpectedDays = expected;
    this.isLoadingShow = true;

    this.attendanceService
      .getSheet(this.showClass, this.showSection, this.showDate, expected)
      .subscribe({
        next: (res) => {
          this.sheetDates = Array.isArray(res?.dates) ? res.dates : [];
          this.sheetStudents = Array.isArray(res?.students) ? res.students : [];
          this.isLoadingShow = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading attendance sheet:', err);
          this.isLoadingShow = false;
          this.setStatus('Could not load attendance sheet from database.', 'error');
          this.cdr.markForCheck();
        },
      });
  }

  getTermAttendanceSummary(student: AttendanceSheetStudent): string {
    const expected = student.termExpected || this.termExpectedDays || 60;
    return `${student.presentDays}/${expected} (${student.attendancePct}%)`;
  }

  getLast5Summary(student: AttendanceSheetStudent): string {
    const count =
      typeof student.last5PresentCount === 'number'
        ? student.last5PresentCount
        : (student.last5Days || []).filter((d) => d.code === 'P').length;
    return `${count}/5`;
  }
}