import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import {
  StudentsService,
  StudentRecord,
  StudentFeedback,
} from './../../services/students/students-service';
import { ClassesService, SchoolClass } from './../../services/classes/classes-service';
import { StatsService } from './../../services/menu/stats-service';

export type { StudentRecord, StudentFeedback };
export type StudentsTab = 'add' | 'show' | 'feedback';
export type AddSubMode = 'menu' | 'add-form' | 'remove-form' | 'import-form';

@Component({
  imports: [CommonModule, FormsModule],
  standalone: true,
  selector: 'app-students-page',
  styleUrl: './students-page.css',
  templateUrl: './students-page.html',
})
export class StudentsPage implements OnInit {
  private studentsService = inject(StudentsService);
  private classesService = inject(ClassesService);
  private statsService = inject(StatsService);
  private router = inject(Router);

  activeTab: StudentsTab = 'add';
  addSubMode: AddSubMode = 'menu';

  isLoadingStudents = true;
  isLoadingClasses = false;
  isLoadingFeedback = false;
  isImporting = false;

  searchTerm = '';
  selectedClassFilter = 'ALL';
  selectedClassName = 'All';
  selectedSectionName = 'All';

  appliedFilters = {
    search: '',
    className: 'All',
    section: 'All',
  };

  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  newStudent: StudentRecord = this.createEmptyStudentForm();
  removeTargetId = '';

  selectedFile: File | null = null;
  importMeta = {
    class_id: '',
    class: '',
    section: '',
    gender: '',
    dob: '',
    address: '',
    reg_date: this.getTodayDate(),
    idPrefix: 'STU',
  };

  feedbackForm = {
    senderId: 'teacher',
    studentId: '',
    comment: '',
  };

  dbClasses: SchoolClass[] = [];
  students: StudentRecord[] = [];
  feedbackList: StudentFeedback[] = [];

  readonly Math = Math;
  pageSize = 10;
  currentPage = 1;

  ngOnInit(): void {
    this.loadClasses();
    this.loadStudents();
    this.loadFeedback();
  }

  get availableClasses(): string[] {
    const classes = new Set(
      this.students
        .map((s) => this.formatStudentClass(s))
        .filter(Boolean)
    );
    return ['ALL', ...Array.from(classes)];
  }

  /** Unique class names from the `classes` table (with fallback to `students` if needed) */
  get classOptions(): string[] {
    const fromClassesTable = this.dbClasses
      .map((c) => (c.className || c.name || '').trim())
      .filter(Boolean);

    if (fromClassesTable.length > 0) {
      return Array.from(new Set(fromClassesTable));
    }

    const fromStudents = this.students
      .map((s) => (s.class || '').trim())
      .filter(Boolean);
    return Array.from(new Set(fromStudents));
  }

  get filterClassOptions(): string[] {
    const set = new Set<string>(this.classOptions);
    for (const s of this.students) {
      const cls = (s.class || '').trim();
      if (cls) {
        set.add(cls);
      }
    }
    return Array.from(set).sort();
  }

  get filterSectionOptions(): string[] {
    const targetClass =
      this.selectedClassName && this.selectedClassName !== 'All'
        ? this.selectedClassName.trim().toLowerCase()
        : '';

    const set = new Set<string>();

    for (const c of this.dbClasses) {
      const cls = (c.className || c.name || '').trim();
      const sec = (c.section || '').trim();
      if (!sec) {
        continue;
      }
      if (!targetClass || cls.toLowerCase() === targetClass) {
        set.add(sec);
      }
    }

    for (const s of this.students) {
      const cls = (s.class || '').trim();
      const sec = (s.section || '').trim();
      if (!sec) {
        continue;
      }
      if (!targetClass || cls.toLowerCase() === targetClass) {
        set.add(sec);
      }
    }

    return Array.from(set).sort();
  }

  get hasActiveStudentFilters(): boolean {
    return Boolean(
      this.searchTerm.trim() ||
        this.selectedClassName !== 'All' ||
        this.selectedSectionName !== 'All' ||
        this.selectedClassFilter !== 'ALL'
    );
  }

  get filteredStudents(): StudentRecord[] {
    const q = this.appliedFilters.search;
    const filterCls = this.appliedFilters.className;
    const filterSec = this.appliedFilters.section;

    return this.students.filter((student) => {
      const classLabel = this.formatStudentClass(student);
      const matchesLegacyChip =
        this.selectedClassFilter === 'ALL' || classLabel === this.selectedClassFilter;

      const stuClass = (student.class || '').trim();
      const stuSection = (student.section || '').trim();

      const matchesClass =
        filterCls === 'All' || stuClass.toLowerCase() === filterCls.toLowerCase();
      const matchesSection =
        filterSec === 'All' || stuSection.toLowerCase() === filterSec.toLowerCase();

      const fullName = this.getStudentFullName(student).toLowerCase();
      const matchesQuery =
        !q ||
        fullName.includes(q) ||
        student.id.toLowerCase().includes(q) ||
        stuClass.toLowerCase().includes(q) ||
        stuSection.toLowerCase().includes(q) ||
        (student.address || '').toLowerCase().includes(q);

      return matchesLegacyChip && matchesClass && matchesSection && matchesQuery;
    });
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get pagedStudents() {
    const safePage = Math.min(Math.max(1, this.currentPage), this.totalPages);
    const start = (safePage - 1) * this.pageSize;
    return this.filteredStudents.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredStudents.length / this.pageSize));
  }

  applyStudentFilters(): void {
    this.appliedFilters = {
      search: this.searchTerm.trim().toLowerCase(),
      className: this.selectedClassName,
      section: this.selectedSectionName,
    };
    this.currentPage = 1;
  }

  resetStudentFilters(): void {
    this.searchTerm = '';
    this.selectedClassName = 'All';
    this.selectedSectionName = 'All';
    this.selectedClassFilter = 'ALL';
    this.applyStudentFilters();
  }

  onFilterClassChange(): void {
    if (
      this.selectedSectionName !== 'All' &&
      !this.filterSectionOptions.includes(this.selectedSectionName)
    ) {
      this.selectedSectionName = 'All';
    }
    this.applyStudentFilters();
  }

  addFeedback(): void {
    const student = this.students.find((s) => s.id === this.feedbackForm.studentId);
    const msg = this.feedbackForm.comment.trim();
    const senderId = (this.feedbackForm.senderId || 'teacher').trim();

    if (!student || !msg) {
      this.setStatus('Please choose a student and enter feedback.', 'error');
      return;
    }

    const studentName = this.getStudentFullName(student);

    this.studentsService
      .addFeedback({
        sender_id: senderId,
        receiver_id: student.id,
        studentId: student.id,
        studentName,
        comment: msg,
        msg,
      })
      .subscribe({
        next: (created) => {
          this.feedbackList = [created, ...this.feedbackList];
          this.feedbackForm.comment = '';
          this.setStatus(`Feedback saved for ${studentName}.`, 'success');
        },
        error: (err) => {
          console.error('Error saving feedback:', err);
          this.setStatus('Could not save feedback to database.', 'error');
        },
      });
  }

  addStudent(): void {
    const id = this.newStudent.id.trim().toUpperCase();
    const fname = this.newStudent.fname.trim();
    const lname = this.newStudent.lname.trim();
    const gender = this.newStudent.gender.trim();
    const studentClass = this.newStudent.class.trim();
    const section = this.newStudent.section.trim();
    const dob = this.newStudent.dob.trim();
    const address = this.newStudent.address.trim();
    const regDate = this.newStudent.reg_date.trim() || this.getTodayDate();

    if (!id || !fname || !lname || !studentClass) {
      this.setStatus('Please fill in Student ID, First Name, Last Name, and Class.', 'error');
      return;
    }

    if (this.students.some((s) => s.id.toUpperCase() === id)) {
      this.setStatus(`Student ID "${id}" already exists.`, 'error');
      return;
    }

    const matchedClass = this.findMatchingClass(studentClass, section);
    const classId = (matchedClass?.class_id || matchedClass?.id || this.newStudent.class_id || '').trim();

    const payload: StudentRecord = {
      id,
      fname,
      lname,
      name: `${fname} ${lname}`.trim(),
      gender,
      class_id: classId,
      classId,
      class: studentClass,
      section,
      gradeClass: section ? `${studentClass} · ${section}` : studentClass,
      dob,
      address,
      reg_date: regDate,
    };

    this.studentsService.addStudent(payload).subscribe({
      next: (created) => {
        this.students = [...this.students, created];
        if (!this.feedbackForm.studentId) {
          this.feedbackForm.studentId = created.id;
        }
        const displayName = this.getStudentFullName(created);
        const displayClass = this.formatStudentClass(created);
        this.setStatus(
          `Added ${displayName} (${created.id}) to ${displayClass}. Default login password: password123.`,
          'success'
        );
        this.addSubMode = 'menu';
        this.statsService.triggerRefresh();
      },
      error: (err) => {
        console.error('Error adding student:', err);
        const serverMsg = err?.error?.error || 'Could not save student to database.';
        this.setStatus(serverMsg, 'error');
      },
    });
  }

  backToMenu(): void {
    this.statusMessage = '';
    this.addSubMode = 'menu';
  }

  cycleClassFilter(): void {
    const list = this.availableClasses;
    const idx = list.indexOf(this.selectedClassFilter);
    this.selectedClassFilter = list[(idx + 1) % list.length];
    this.currentPage = 1;
  }

  formatStudentClass(student: StudentRecord): string {
    const cls = (student.class || '').trim();
    const sec = (student.section || '').trim();
    if (cls && sec) {
      return `${cls} · ${sec}`;
    }
    return cls || sec || student.gradeClass || student.class_id || student.classId || '';
  }

  /** Sections from the `classes` table matching the selected class */
  getAddStudentSections(): string[] {
    return this.getSectionsForClass(this.newStudent.class);
  }

  getImportSections(): string[] {
    return this.getSectionsForClass(this.importMeta.class);
  }

  getStudentFullName(student: StudentRecord): string {
    const combined = `${student.fname || ''} ${student.lname || ''}`.trim();
    return combined || student.name || student.id;
  }

  loadClasses(): void {
    this.isLoadingClasses = true;
    this.classesService.getClasses().subscribe({
      next: (data) => {
        this.dbClasses = Array.isArray(data) ? data : [];
        this.isLoadingClasses = false;
        this.syncSelectedClassIds();
      },
      error: (err) => {
        console.error('Error loading classes for dropdowns:', err);
        this.isLoadingClasses = false;
      },
    });
  }

  loadFeedback(): void {
    this.isLoadingFeedback = true;
    this.studentsService.getFeedback().subscribe({
      next: (data) => {
        this.feedbackList = data;
        this.isLoadingFeedback = false;
      },
      error: (err) => {
        console.error('Error loading feedback:', err);
        this.isLoadingFeedback = false;
      },
    });
  }

  loadStudents(): void {
    this.isLoadingStudents = true;
    this.studentsService.getStudents().subscribe({
      next: (data) => {
        this.students = data;
        this.isLoadingStudents = false;
        this.currentPage = 1;
        this.ensureFeedbackStudent();
        if (!this.removeTargetId && this.students.length > 0) {
          this.removeTargetId = this.students[0].id;
        }
      },
      error: (err) => {
        console.error('Error loading students:', err);
        this.setStatus('Could not load students from database.', 'error');
        this.isLoadingStudents = false;
      },
    });
  }

  onAddClassChange(): void {
    const validSections = this.getAddStudentSections();
    if (this.newStudent.section && !validSections.includes(this.newStudent.section)) {
      this.newStudent.section = '';
    }
    if (validSections.length === 1 && !this.newStudent.section) {
      this.newStudent.section = validSections[0];
    }
    this.syncAddStudentClassId();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files && input.files.length > 0 ? input.files[0] : null;
    this.selectedFile = file;
  }

  onImportClassChange(): void {
    const validSections = this.getImportSections();
    if (this.importMeta.section && !validSections.includes(this.importMeta.section)) {
      this.importMeta.section = '';
    }
    this.syncImportClassId();
  }

  onSearchChange(): void {
    this.appliedFilters.search = this.searchTerm.trim().toLowerCase();
    this.currentPage = 1;
  }

  openAddStudentForm(): void {
    this.statusMessage = '';
    this.loadClasses();
    this.newStudent = this.createEmptyStudentForm();
    this.addSubMode = 'add-form';
  }

  openImportForm(): void {
    this.statusMessage = '';
    this.loadClasses();
    this.selectedFile = null;
    this.importMeta = {
      class_id: '',
      class: '',
      section: '',
      gender: '',
      dob: '',
      address: '',
      reg_date: this.getTodayDate(),
      idPrefix: 'STU',
    };
    this.addSubMode = 'import-form';
  }

  openRemoveStudentForm(): void {
    this.statusMessage = '';
    this.removeTargetId = this.students[0]?.id ?? '';
    this.addSubMode = 'remove-form';
  }

  removeStudentById(targetId?: string): void {
    const idToRemove = (targetId ?? this.removeTargetId).trim();
    if (!idToRemove) {
      this.setStatus('Select or enter a Student ID to remove.', 'error');
      return;
    }

    const existing = this.students.find((s) => s.id.toLowerCase() === idToRemove.toLowerCase());
    if (!existing) {
      this.setStatus(`No student found with ID "${idToRemove}".`, 'error');
      return;
    }

    this.studentsService.deleteStudent(existing.id).subscribe({
      next: () => {
        this.students = this.students.filter((s) => s.id !== existing.id);
        if (this.feedbackForm.studentId === existing.id) {
          this.feedbackForm.studentId = this.students[0]?.id ?? '';
        }
        this.setStatus(`Removed ${this.getStudentFullName(existing)} (${existing.id}).`, 'success');
        this.removeTargetId = this.students[0]?.id ?? '';
        if (this.activeTab === 'add') {
          this.addSubMode = 'menu';
        }
        this.statsService.triggerRefresh();
      },
      error: (err) => {
        console.error('Error deleting student:', err);
        this.setStatus('Could not remove student from database.', 'error');
      },
    });
  }

  setPage(page: number): void {
    this.currentPage = Math.min(Math.max(1, page), this.totalPages);
  }

  setTab(tab: StudentsTab): void {
    this.activeTab = tab;
    this.statusMessage = '';
    if (tab === 'add') {
      this.addSubMode = 'menu';
      this.loadClasses();
    } else if (tab === 'feedback') {
      this.ensureFeedbackStudent();
    }
  }

  uploadAndImportStudents(): void {
    if (!this.selectedFile) {
      this.setStatus('Please choose a PDF or Word (.docx) file first.', 'error');
      return;
    }

    const matchedClass = this.findMatchingClass(this.importMeta.class, this.importMeta.section);
    const resolvedClassId = (matchedClass?.class_id || matchedClass?.id || this.importMeta.class_id || '').trim();

    this.isImporting = true;
    this.studentsService
      .importStudentsFile(this.selectedFile, {
        ...this.importMeta,
        class_id: resolvedClassId,
        class: this.importMeta.class.trim() || 'Unassigned',
      })
      .subscribe({
        next: (res) => {
          this.isImporting = false;
          this.students = [...res.students, ...this.students];
          this.ensureFeedbackStudent();
          const defaultPwd = res.defaultPassword || 'password123';
          this.setStatus(
            `Extracted and saved ${res.importedCount} student(s) from ${this.selectedFile?.name}. Default login password: ${defaultPwd}.`,
            'success'
          );
          this.selectedFile = null;
          this.addSubMode = 'menu';
          this.statsService.triggerRefresh();
        },
        error: (err) => {
          this.isImporting = false;
          console.error('Error importing students:', err);
          const msg = err?.error?.error || 'Failed to extract and save students from document.';
          this.setStatus(msg, 'error');
        },
      });
  }

  viewStudent(studentId?: string): void {
    const cleanId = (studentId ?? '').trim();
    if (!cleanId) {
      return;
    }
    this.router.navigate(['/main/students', cleanId]);
  }

  private createEmptyStudentForm(): StudentRecord {
    return {
      id: '',
      fname: '',
      lname: '',
      gender: '',
      class_id: '',
      class: '',
      section: '',
      dob: '',
      address: '',
      reg_date: this.getTodayDate(),
    };
  }

  private ensureFeedbackStudent(): void {
    if (!this.feedbackForm.studentId && this.students.length > 0) {
      this.feedbackForm.studentId = this.students[0].id;
    }
  }

  private findMatchingClass(className?: string, section?: string): SchoolClass | undefined {
    const targetCls = (className || '').trim().toLowerCase();
    const targetSec = (section || '').trim().toLowerCase();
    if (!targetCls) {
      return undefined;
    }

    if (targetSec) {
      const exact = this.dbClasses.find(
        (c) =>
          (c.className || c.name || '').trim().toLowerCase() === targetCls &&
          (c.section || '').trim().toLowerCase() === targetSec
      );
      if (exact) {
        return exact;
      }
    }

    return this.dbClasses.find(
      (c) => (c.className || c.name || '').trim().toLowerCase() === targetCls
    );
  }

  private getSectionsForClass(className?: string): string[] {
    const target = (className || '').trim().toLowerCase();
    const matching = this.dbClasses.filter((c) => {
      const name = (c.className || c.name || '').trim().toLowerCase();
      return !target || name === target;
    });

    const sections = matching
      .map((c) => (c.section || '').trim())
      .filter(Boolean);

    return Array.from(new Set(sections));
  }

  private getTodayDate(): string {
    return new Date().toISOString().split('T')[0];
  }

  private setStatus(msg: string, type: 'success' | 'error'): void {
    this.statusMessage = msg;
    this.statusType = type;
  }

  private syncAddStudentClassId(): void {
    const matched = this.findMatchingClass(this.newStudent.class, this.newStudent.section);
    const resolvedId = (matched?.class_id || matched?.id || '').trim();
    this.newStudent.class_id = resolvedId;
    this.newStudent.classId = resolvedId;
  }

  private syncImportClassId(): void {
    const matched = this.findMatchingClass(this.importMeta.class, this.importMeta.section);
    this.importMeta.class_id = (matched?.class_id || matched?.id || '').trim();
  }

  private syncSelectedClassIds(): void {
    this.syncAddStudentClassId();
    this.syncImportClassId();
  }
}