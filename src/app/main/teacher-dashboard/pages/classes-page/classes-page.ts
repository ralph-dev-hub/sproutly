import { CommonModule } from '@angular/common';
import {
  Component,
  OnInit,
  DestroyRef,
  inject,
  HostListener,
  signal,
  ChangeDetectorRef,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { merge, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { ClassesService, SchoolClass } from './../../services/classes/classes-service';
import { StatsService } from './../../services/menu/stats-service';
import { Router } from '@angular/router';

export type { SchoolClass };

interface ClassFormState {
  className: string;
  section: string;
  fees: number;
  code: string;
  level: string;
  room: string;
  studentCount: number;
  capacity: number;
  scheduleSummary: string;
  status: 'Active' | 'Full' | 'Inactive';
}

@Component({
  standalone: true,
  selector: 'app-classes-page',
  imports: [CommonModule, FormsModule],
  templateUrl: './classes-page.html',
  styleUrl: './classes-page.css',
})
export class ClassesPage implements OnInit {
  private classesService = inject(ClassesService);
  private statsService = inject(StatsService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);
  private router = inject(Router);

  classesSignal = signal<SchoolClass[]>([]);

  // Keeps compatibility with templates/getters reading `this.classes`
  get classes(): SchoolClass[] {
    return this.classesSignal();
  }

  set classes(value: SchoolClass[]) {
    this.classesSignal.set(value);
  }

  isLoading = true;
  errorMessage = '';

  searchQuery = '';
  selectedLevel = 'All';
  selectedStatus = 'All';

  isModalOpen = false;
  editingId: string | null = null;
  formError = '';

  readonly Math = Math;
  pageSize = 10;
  currentPage = 1;

  form: ClassFormState = this.createEmptyForm();

  readonly levels = [
    'All',
    'Lower Secondary (Forms 1–4)',
    'Upper Secondary (Forms 5–6)',
  ];

  readonly statuses: Array<'All' | 'Active' | 'Full' | 'Inactive'> = [
    'All',
    'Active',
    'Full',
    'Inactive',
  ];

  private readonly pollIntervalMs = 20000;

  ngOnInit(): void {
    this.startLiveClasses();
  }

  @HostListener('document:visibilitychange')
  onVisibilityChange(): void {
    if (document.visibilityState === 'visible') {
      this.loadClasses(false);
    }
  }

  private startLiveClasses(): void {
    const refreshStream$ =
      'refresh$' in this.classesService && this.classesService.refresh$
        ? this.classesService.refresh$
        : merge();

    merge(timer(0, this.pollIntervalMs), refreshStream$)
      .pipe(
        switchMap(() => {
          const showSpinner = this.classesSignal().length === 0;
          if (showSpinner) {
            this.isLoading = true;
          }
          return this.classesService.getClasses();
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (data) => {
          this.classesSignal.set(Array.isArray(data) ? data : []);
          this.errorMessage = '';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading classes:', err);
          if (this.classesSignal().length === 0) {
            this.errorMessage = 'Could not load classes from the database.';
          }
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  loadClasses(showSpinner = true): void {
    if (showSpinner) {
      this.isLoading = true;
    }
    this.errorMessage = '';

    this.classesService
      .getClasses()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (data) => {
          this.classesSignal.set(Array.isArray(data) ? data : []);
          this.isLoading = false;
          this.cdr.markForCheck();
        },
        error: (err) => {
          console.error('Error loading classes:', err);
          this.errorMessage = 'Could not load classes from the database.';
          this.isLoading = false;
          this.cdr.markForCheck();
        },
      });
  }

  get filteredClasses(): SchoolClass[] {
    const query = this.searchQuery.trim().toLowerCase();

    return this.classesSignal().filter((item) => {
      const matchesLevel = this.selectedLevel === 'All' || item.level === this.selectedLevel;
      const matchesStatus = this.selectedStatus === 'All' || item.status === this.selectedStatus;
      const matchesQuery =
        !query ||
        item.name.toLowerCase().includes(query) ||
        item.className.toLowerCase().includes(query) ||
        item.section.toLowerCase().includes(query) ||
        item.code.toLowerCase().includes(query) ||
        item.room.toLowerCase().includes(query);

      return matchesLevel && matchesStatus && matchesQuery;
    });
  }

  get totalStudents(): number {
    return this.classesSignal().reduce((sum, item) => sum + item.studentCount, 0);
  }

  get totalCapacity(): number {
    return this.classesSignal().reduce((sum, item) => sum + item.capacity, 0);
  }

  get activeClassCount(): number {
    return this.classesSignal().filter((item) => item.status === 'Active').length;
  }

  get occupancyPercent(): number {
    if (!this.totalCapacity) {
      return 0;
    }
    return Math.min(100, Math.round((this.totalStudents / this.totalCapacity) * 100));
  }

  getClassOccupancy(item: SchoolClass): number {
    if (!item.capacity) {
      return 0;
    }
    return Math.min(100, Math.round((item.studentCount / item.capacity) * 100));
  }

  openAddModal(): void {
    this.editingId = null;
    this.formError = '';
    this.form = this.createEmptyForm();
    this.isModalOpen = true;
    this.cdr.markForCheck();
  }

  openEditModal(item: SchoolClass): void {
    this.editingId = item.id;
    this.formError = '';
    this.form = {
      className: item.className || item.name,
      section: item.section || '',
      fees: Number(item.fees) || 0,
      code: item.code,
      level: item.level,
      room: item.room,
      studentCount: item.studentCount,
      capacity: item.capacity,
      scheduleSummary: item.scheduleSummary,
      status: item.status,
    };
    this.isModalOpen = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.isModalOpen = false;
    this.editingId = null;
    this.formError = '';
    this.cdr.markForCheck();
  }

  saveClass(): void {
    const className = this.form.className.trim();
    const section = this.form.section.trim();
    const fees = Number(this.form.fees);
    const capacity = Number(this.form.capacity);

    if (!className) {
      this.formError = 'Please enter a class name.';
      this.cdr.markForCheck();
      return;
    }

    if (!Number.isFinite(fees) || fees < 0) {
      this.formError = 'Fees must be 0 or greater.';
      this.cdr.markForCheck();
      return;
    }

    if (!Number.isFinite(capacity) || capacity < 0) {
      this.formError = 'Capacity must be 0 or greater.';
      this.cdr.markForCheck();
      return;
    }

    this.formError = '';

    if (this.editingId) {
      const targetId = this.editingId;
      this.classesService
        .updateClass({
          id: targetId,
          class_id: targetId,
          className,
          section,
          capacity,
          fees,
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (updated) => {
            this.classesSignal.update((current) =>
              current.map((item) =>
                item.id === targetId
                  ? {
                      ...item,
                      ...updated,
                      id: updated.id || targetId,
                      class_id: updated.class_id || targetId,
                      code: this.form.code.trim().toUpperCase() || updated.code,
                      level: this.form.level,
                      room: this.form.room.trim() || updated.room,
                      studentCount: updated.studentCount ?? item.studentCount,
                      capacity,
                      fees,
                      scheduleSummary: this.form.scheduleSummary.trim() || updated.scheduleSummary,
                      status: this.form.status,
                    }
                  : item
              )
            );
            this.closeModal();
            this.statsService.triggerRefresh();
          },
          error: (err) => {
            console.error('Error updating class:', err);
            this.formError = 'Failed to update class in database.';
            this.cdr.markForCheck();
          },
        });
    } else {
      this.classesService
        .createClass({
          className,
          section,
          capacity,
          fees,
        })
        .pipe(takeUntilDestroyed(this.destroyRef))
        .subscribe({
          next: (created) => {
            const hydrated: SchoolClass = {
              ...created,
              code: this.form.code.trim().toUpperCase() || created.code,
              level: this.form.level,
              room: this.form.room.trim() || created.room,
              studentCount: created.studentCount ?? 0,
              capacity,
              fees,
              scheduleSummary: this.form.scheduleSummary.trim() || created.scheduleSummary,
              status: this.form.status,
            };
            this.classesSignal.update((current) => [hydrated, ...current]);
            this.closeModal();
            this.statsService.triggerRefresh();
          },
          error: (err) => {
            console.error('Error creating class:', err);
            this.formError = 'Failed to save class to database.';
            this.cdr.markForCheck();
          },
        });
    }
  }

  deleteClass(id: string): void {
    this.classesService
      .deleteClass(id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: () => {
          this.classesSignal.update((current) => current.filter((item) => item.id !== id));
          this.cdr.markForCheck();
          this.statsService.triggerRefresh();
        },
        error: (err) => {
          console.error('Error deleting class:', err);
          this.errorMessage =
            err?.status === 409
              ? 'Cannot delete class because subjects or records reference it.'
              : 'Failed to delete class from database.';
          this.cdr.markForCheck();
        },
      });
  }

  resetFilters(): void {
    this.searchQuery = '';
    this.selectedLevel = 'All';
    this.selectedStatus = 'All';
    this.cdr.markForCheck();
  }

  private createEmptyForm(): ClassFormState {
    return {
      className: '',
      section: '',
      fees: 0,
      code: '',
      level: 'Lower Secondary (Forms 1–4)',
      room: '',
      studentCount: 0,
      capacity: 40,
      scheduleSummary: 'Mon–Fri · 07:30–14:30',
      status: 'Active',
    };
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredClasses.length / this.pageSize));
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get pagedClasses() {
    const safePage = Math.min(Math.max(1, this.currentPage), this.totalPages);
    const start = (safePage - 1) * this.pageSize;
    return this.filteredClasses.slice(start, start + this.pageSize);
  }

  setPage(page: number): void {
    this.currentPage = Math.min(Math.max(1, page), this.totalPages);
  }

  onFilterChange(): void {
    this.currentPage = 1;
  }

  viewClass(item: { id?: string | number }): void {
    if (item?.id !== undefined && item?.id !== null && String(item.id) !== '') {
      this.router.navigate(['/main/classes', String(item.id)]);
      console.log('Navigating to class detail page for class ID:', item.id);
    }
  }
}