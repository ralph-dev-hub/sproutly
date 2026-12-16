import {
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  Type,
  inject,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Subscription, combineLatest, filter } from 'rxjs';
import {
  StudentDetailsService,
  StudentRecord,
  StudentFeedback,
  StudentClassDetails,
  StudentSubjectItem,
  PortalNotice,
} from '../../teacher-dashboard/services/students/student-details-service';
import { SubjectDetailPanel } from '../../teacher-dashboard/pages/subject-detail-panel/subject-detail-panel';

export type StudentSectionTab = 'attendance' | 'syllabus' | 'fees-status' | 'reports';

@Component({
  selector: 'app-student-detail-page',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterOutlet],
  templateUrl: './student-details-page.html',
  styleUrl: './student-details-page.css',
})
export class StudentDetailsPage implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private studentDetailsService = inject(StudentDetailsService);
  private platformId = inject(PLATFORM_ID);
  private cdr = inject(ChangeDetectorRef);
  private routeSub?: Subscription;
  private routerSub?: Subscription;

  studentId = '';
  student: StudentRecord | null = null;
  classDetails: StudentClassDetails | null = null;
  subjects: StudentSubjectItem[] = [];
  selectedSubjectId: string | null = null;
  selectedSubject: StudentSubjectItem | null = null;
  activeSubjectComponent: Type<unknown> | null = null;
  activeSection: StudentSectionTab = 'attendance';

  notices: PortalNotice[] = [];
  feedbackList: StudentFeedback[] = [];

  isProfileCollapsed = false;
isSectionsCollapsed = false;
isSubjectsCollapsed = false;

toggleProfileSection(): void {
  this.isProfileCollapsed = !this.isProfileCollapsed;
  this.cdr.detectChanges();
}

toggleSectionsBlock(): void {
  this.isSectionsCollapsed = !this.isSectionsCollapsed;
  this.cdr.detectChanges();
}

toggleSubjectsBlock(): void {
  this.isSubjectsCollapsed = !this.isSubjectsCollapsed;
  this.cdr.detectChanges();
}

  isLoading = true;
  errorMessage = '';
  newComment = '';
  isSavingFeedback = false;

  get subjectComponentInputs(): Record<string, unknown> {
    return {
      subject: this.selectedSubject,
      student: this.student,
      onClose: () => {
        this.selectedSubjectId = null;
        this.selectedSubject = null;
        this.activeSubjectComponent = null;
        this.cdr.detectChanges();
      },
    };
  }

  ngOnInit(): void {
    this.syncActiveSectionFromUrl(this.router.url);

    this.routerSub = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.syncActiveSectionFromUrl(event.urlAfterRedirects || event.url);
        this.cdr.detectChanges();
      });

    this.routeSub = combineLatest([this.route.paramMap, this.route.queryParamMap]).subscribe(
      ([params, queryParams]) => {
        // Route uses `:token`, which holds the student `id` (e.g. STU-016)
        const paramId = (
          params.get('id') ??
          queryParams.get('id') ??
          params.get('token') ??
          queryParams.get('token') ??
          ''
        ).trim();

        this.studentId = paramId;

        if (!isPlatformBrowser(this.platformId)) {
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        }

        if (!this.studentId) {
          this.isLoading = false;
          this.errorMessage = 'No student ID was provided in the URL.';
          this.cdr.detectChanges();
          return;
        }

        this.loadStudentDetails();
      }
    );
  }

  isLeftRailCollapsed = false;
  isRightRailCollapsed = false;

  toggleLeftRail(): void {
    this.isLeftRailCollapsed = !this.isLeftRailCollapsed;
    this.cdr.detectChanges();
  }

  toggleRightRail(): void {
    this.isRightRailCollapsed = !this.isRightRailCollapsed;
    this.cdr.detectChanges();
  }

  ngOnDestroy(): void {
    this.routeSub?.unsubscribe();
    this.routerSub?.unsubscribe();
  }

  navigateToSection(section: StudentSectionTab): void {
    this.activeSection = section;
    this.router.navigate([section], {
      relativeTo: this.route,
      queryParamsHandling: 'preserve',
    });
    this.cdr.detectChanges();
  }

  selectSubject(subjectId: string): void {
    if (this.selectedSubjectId === subjectId) {
      this.selectedSubjectId = null;
      this.selectedSubject = null;
      this.activeSubjectComponent = null;
      this.cdr.detectChanges();
      return;
    }

    const found = this.subjects.find((s) => s.subject_id === subjectId) ?? null;
    this.selectedSubjectId = found ? found.subject_id : null;
    this.selectedSubject = found;
    this.activeSubjectComponent = found ? this.resolveSubjectComponent(found) : null;
    this.cdr.detectChanges();
  }

  private resolveSubjectComponent(subject: StudentSubjectItem): Type<unknown> {
    const normalized = (subject.subject_name || '').trim().toLowerCase();
    switch (normalized) {
      case 'biology':
      case 'geography':
      case 'history':
      case 'literature in english':
      default:
        return SubjectDetailPanel;
    }
  }

  backToStudents(): void {
    this.router.navigate(['/main/students']);
  }

  submitFeedback(): void {
    const msg = this.newComment.trim();
    const targetId = (this.student?.id || this.studentId || '').trim();
    if (!msg || this.isSavingFeedback || !targetId) {
      return;
    }

    const studentName =
      `${this.student?.fname || ''} ${this.student?.lname || ''}`.trim() ||
      this.student?.name ||
      targetId;

    this.isSavingFeedback = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.studentDetailsService
      .addFeedback({
        sender_id: 'teacher',
        receiver_id: targetId,
        studentId: targetId,
        studentName,
        comment: msg,
        msg,
      })
      .subscribe({
        next: (created) => {
          this.feedbackList = [created, ...this.feedbackList];
          this.newComment = '';
          this.isSavingFeedback = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to save feedback:', err);
          this.errorMessage =
            err?.error?.error || 'Could not save feedback. Please try again.';
          this.isSavingFeedback = false;
          this.cdr.detectChanges();
        },
      });
  }

  private syncActiveSectionFromUrl(url: string): void {
    const normalized = (url || '').toLowerCase();
    if (normalized.includes('/syllabus')) {
      this.activeSection = 'syllabus';
    } else if (normalized.includes('/fees-status') || normalized.includes('/fees')) {
      this.activeSection = 'fees-status';
    } else if (normalized.includes('/reports')) {
      this.activeSection = 'reports';
    } else {
      this.activeSection = 'attendance';
    }
  }

  private extractStudentRecord(res: any): StudentRecord | null {
    if (!res || typeof res !== 'object') {
      return null;
    }

    const candidate =
      res?.student ??
      res?.data?.student ??
      res?.profile ??
      (res?.data && typeof res.data === 'object' && !Array.isArray(res.data) ? res.data : null) ??
      res;

    if (!candidate || typeof candidate !== 'object') {
      return null;
    }

    const hasIdentity = Boolean(
      candidate.id ||
      candidate.student_id ||
      candidate.fname ||
      candidate.lname ||
      candidate.name
    );

    return hasIdentity ? (candidate as StudentRecord) : null;
  }

  private loadStudentDetails(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.student = null;
    this.classDetails = null;
    this.subjects = [];
    this.selectedSubjectId = null;
    this.selectedSubject = null;
    this.activeSubjectComponent = null;
    this.feedbackList = [];
    this.notices = [];
    this.cdr.detectChanges();

    this.studentDetailsService.getStudentDetailsById(this.studentId).subscribe({
      next: (res: any) => {
        const rawStudent = this.extractStudentRecord(res);

        if (!rawStudent) {
          this.errorMessage = res?.error || 'Student record not found.';
          this.isLoading = false;
          this.cdr.detectChanges();
          return;
        }

        const resolvedId = (
          rawStudent.id ||
          (rawStudent as any).student_id ||
          this.studentId
        ).trim();
        const fullName =
          rawStudent.name ||
          `${rawStudent.fname ?? ''} ${rawStudent.lname ?? ''}`.trim() ||
          resolvedId;

        this.student = {
          ...rawStudent,
          id: resolvedId,
          name: fullName,
        };

        this.classDetails =
          res?.classDetails ??
          rawStudent.classDetails ??
          (rawStudent.class_id || rawStudent.classId || rawStudent.class
            ? {
              class_id: rawStudent.class_id || rawStudent.classId || '',
              name: rawStudent.section
                ? `${rawStudent.class} (${rawStudent.section})`
                : rawStudent.class || '',
              className: rawStudent.class,
              section: rawStudent.section,
            }
            : null);

        this.subjects = Array.isArray(res?.subjects)
          ? res.subjects
          : Array.isArray(rawStudent.subjects)
            ? rawStudent.subjects
            : [];

        this.feedbackList = Array.isArray(res?.feedback) ? res.feedback : [];
        this.notices = Array.isArray(res?.notices) ? res.notices : [];

        this.isLoading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error loading student details:', err);
        this.errorMessage =
          err?.status === 404
            ? 'Student not found.'
            : err?.error?.error || 'Failed to load student details from server.';
        this.isLoading = false;
        this.cdr.detectChanges();
      },
    });
  }
}