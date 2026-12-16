import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Component, OnInit, DestroyRef, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { switchMap, tap } from 'rxjs/operators';
import {
  ClassesService,
  SchoolClass,
  ClassSubject,
  ClassStudent,
} from './../../../services/classes/classes-service';

type FoldableSection = 'schedule' | 'subjects' | 'students';
type ClassDetailTab = 'main' | 'discussions';

interface NewStudentFormModel {
  id: string;
  fname: string;
  lname: string;
  gender: string;
  dob: string;
  address: string;
}

interface DiscussionReply {
  id: string;
  author: string;
  roleBadge?: string;
  createdAtLabel: string;
  body: string;
}

interface DiscussionPost {
  id: string;
  author: string;
  roleBadge?: string;
  pinnedBy?: string;
  createdAtLabel: string;
  activityLabel: string;
  votes: number;
  userVote: -1 | 0 | 1;
  title: string;
  paragraphs: string[];
  replies: DiscussionReply[];
  createdTimestamp: number;
}

@Component({
  imports: [CommonModule, FormsModule],
  standalone: true,
  selector: 'app-class-detail-page',
  styleUrl: './class-detail-page.css',
  templateUrl: './class-detail-page.html',
})
export class ClassDetailPage implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private http = inject(HttpClient);
  private classesService = inject(ClassesService);
  private destroyRef = inject(DestroyRef);
  private cdr = inject(ChangeDetectorRef);

  private readonly studentsApiUrl = 'http://localhost/sproutly-api/teacher/students/students_api.php';

  classId = '';
  classItem: SchoolClass | null = null;
  subjects: ClassSubject[] = [];
  students: ClassStudent[] = [];
  visibleStudents: ClassStudent[] = [];
  totalFilteredStudents = 0;
  isLoading = true;
  errorMessage = '';

  activeTab: ClassDetailTab = 'main';

  scheduleOpen = true;
  subjectsOpen = true;
  studentsOpen = true;

  // Inline Add Subject state
  isAddSubjectOpen = false;
  newSubjectName = '';
  newSubjectId = '';
  isSavingSubject = false;
  subjectError = '';

  // Inline Add Student state
  isAddStudentOpen = false;
  isSavingStudent = false;
  studentError = '';
  newStudent: NewStudentFormModel = {
    id: '',
    fname: '',
    lname: '',
    gender: '',
    dob: '',
    address: '',
  };

  // Search & pagination state for Active Students
  studentSearchQuery = '';
  currentPage = 1;
  pageSize = 5;

  // Class Discussions state
  discussionPosts: DiscussionPost[] = [];
  isNewPostOpen = false;
  newPostTitle = '';
  newPostBody = '';
  newPostPinned = true;
  discussionError = '';

  sortOrder: 'newest' | 'votes' = 'newest';
  filterPinnedOnly = false;
  notificationsEnabled = false;

  activeReplyPostId: string | null = null;
  replyDraft = '';

  ngOnInit(): void {
    this.route.paramMap
      .pipe(
        tap((params) => {
          this.classId = (
            params.get('class_id') ??
            params.get('id') ??
            params.get('classId') ??
            ''
          ).trim();
          this.activeTab = 'main';
          this.studentSearchQuery = '';
          this.currentPage = 1;
          this.isLoading = true;
          this.errorMessage = '';
          this.cdr.detectChanges();
        }),
        switchMap(() => {
          if (!this.classId) {
            return of(null);
          }
          return this.classesService.getClassById(this.classId);
        }),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe({
        next: (rawData) => {
          const item = this.normalizeClassDetail(rawData, this.classId);
          if (!item || (!item.className && !item.name && !item.class_id)) {
            this.classItem = null;
            this.subjects = [];
            this.students = [];
            this.visibleStudents = [];
            this.totalFilteredStudents = 0;
            this.discussionPosts = [];
            this.errorMessage = this.classId
              ? `No details found for class "${this.classId}".`
              : 'Missing class_id in URL.';
          } else {
            this.classItem = item;
            this.subjects = item.subjects ?? [];
            this.students = item.students ?? [];
            this.seedDiscussionsForClass(item);
            this.refreshStudentView();
          }
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to load class details:', err);
          this.classItem = null;
          this.subjects = [];
          this.students = [];
          this.visibleStudents = [];
          this.totalFilteredStudents = 0;
          this.discussionPosts = [];
          this.errorMessage =
            err?.status === 404
              ? 'Class record was not found.'
              : 'Could not load class details from the database.';
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  selectTab(tab: ClassDetailTab): void {
    this.activeTab = tab;
    this.cdr.detectChanges();
  }

  private seedDiscussionsForClass(item: SchoolClass): void {
    const classLabel = item.name || item.className || 'this class';
    this.discussionPosts = [
      {
        id: 'post-welcome',
        author: 'Class Coordinator',
        roleBadge: 'Staff',
        pinnedBy: 'Class Coordinator',
        createdAtLabel: 'Nov 24, 2026',
        activityLabel: '20 days ago',
        votes: 9,
        userVote: 0,
        title: 'Welcome Announcement',
        paragraphs: [
          'Dear Students,',
          `Welcome to your <strong>${this.escapeHtml(classLabel)}</strong> class discussion board! Use this space to share study notes, ask questions about topics and assignments, and stay updated on upcoming classroom announcements and schedules.`,
        ],
        replies: [],
        createdTimestamp: Date.now() - 86400000 * 20,
      },
    ];
  }

  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  get displayedPosts(): DiscussionPost[] {
    const base = this.filterPinnedOnly
      ? this.discussionPosts.filter((p) => Boolean(p.pinnedBy))
      : [...this.discussionPosts];

    if (this.sortOrder === 'votes') {
      return base.sort((a, b) => b.votes - a.votes || b.createdTimestamp - a.createdTimestamp);
    }
    return base.sort((a, b) => b.createdTimestamp - a.createdTimestamp);
  }

  openNewPostComposer(event?: Event): void {
    event?.stopPropagation();
    this.isNewPostOpen = true;
    this.discussionError = '';
    this.cdr.detectChanges();
  }

  cancelNewPost(): void {
    this.isNewPostOpen = false;
    this.newPostTitle = '';
    this.newPostBody = '';
    this.newPostPinned = true;
    this.discussionError = '';
    this.cdr.detectChanges();
  }

  submitDiscussionPost(): void {
    const title = this.newPostTitle.trim();
    const body = this.newPostBody.trim();
    if (!title || !body) {
      this.discussionError = 'Please enter both a topic title and message.';
      this.cdr.detectChanges();
      return;
    }

    const now = Date.now();
    const formattedDate = new Date(now).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    const paragraphs = body
      .split(/\n+/)
      .map((line) => this.escapeHtml(line.trim()))
      .filter(Boolean);

    const post: DiscussionPost = {
      id: `post-${now}`,
      author: 'Class Teacher',
      roleBadge: 'Staff',
      pinnedBy: this.newPostPinned ? 'Class Teacher' : undefined,
      createdAtLabel: formattedDate,
      activityLabel: 'Just now',
      votes: 1,
      userVote: 1,
      title,
      paragraphs,
      replies: [],
      createdTimestamp: now,
    };

    this.discussionPosts = [post, ...this.discussionPosts];
    this.cancelNewPost();
    this.cdr.detectChanges();
  }

  votePost(post: DiscussionPost, delta: 1 | -1): void {
    if (post.userVote === delta) {
      post.votes -= delta;
      post.userVote = 0;
    } else {
      post.votes += delta - post.userVote;
      post.userVote = delta;
    }
    this.cdr.detectChanges();
  }

  openReplyBox(post: DiscussionPost): void {
    this.activeReplyPostId = post.id;
    this.replyDraft = '';
    this.cdr.detectChanges();
  }

  cancelReply(): void {
    this.activeReplyPostId = null;
    this.replyDraft = '';
    this.cdr.detectChanges();
  }

  submitReply(post: DiscussionPost): void {
    const text = this.replyDraft.trim();
    if (!text) {
      return;
    }
    post.replies = [
      ...post.replies,
      {
        id: `reply-${Date.now()}`,
        author: 'Class Member',
        createdAtLabel: 'Just now',
        body: text,
      },
    ];
    post.activityLabel = 'Just now';
    this.activeReplyPostId = null;
    this.replyDraft = '';
    this.cdr.detectChanges();
  }

  cycleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'newest' ? 'votes' : 'newest';
    this.cdr.detectChanges();
  }

  toggleFilterPinned(): void {
    this.filterPinnedOnly = !this.filterPinnedOnly;
    this.cdr.detectChanges();
  }

  toggleNotifications(): void {
    this.notificationsEnabled = !this.notificationsEnabled;
    this.cdr.detectChanges();
  }

  get occupancyPercent(): number {
    const enrolled = this.students.length || this.classItem?.studentCount || 0;
    if (!this.classItem || !this.classItem.capacity) {
      return 0;
    }
    return Math.min(100, Math.round((enrolled / this.classItem.capacity) * 100));
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalFilteredStudents / this.pageSize));
  }

  get pageNumbers(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  get paginationStart(): number {
    if (this.totalFilteredStudents === 0) {
      return 0;
    }
    return (this.currentPage - 1) * this.pageSize + 1;
  }

  get paginationEnd(): number {
    return Math.min(this.totalFilteredStudents, this.currentPage * this.pageSize);
  }

  private refreshStudentView(): void {
    const q = this.studentSearchQuery.trim().toLowerCase();
    const matched = !q
      ? this.students
      : this.students.filter((student) => {
          const id = String(student.id ?? student.student_id ?? '').toLowerCase();
          const fullName = String(student.full_name ?? '').toLowerCase();
          const fname = String(student.fname ?? '').toLowerCase();
          const lname = String(student.lname ?? '').toLowerCase();
          const gender = String(student.gender ?? '').toLowerCase();
          const status = String(student.status ?? '').toLowerCase();

          return (
            id.includes(q) ||
            fullName.includes(q) ||
            fname.includes(q) ||
            lname.includes(q) ||
            gender.includes(q) ||
            status.includes(q)
          );
        });

    this.totalFilteredStudents = matched.length;
    const maxPage = Math.max(1, Math.ceil(matched.length / this.pageSize));
    if (this.currentPage > maxPage) {
      this.currentPage = maxPage;
    }
    if (this.currentPage < 1) {
      this.currentPage = 1;
    }

    const startIdx = (this.currentPage - 1) * this.pageSize;
    this.visibleStudents = matched.slice(startIdx, startIdx + this.pageSize);
  }

  onStudentSearchChange(query: string): void {
    this.studentSearchQuery = query ?? '';
    this.currentPage = 1;
    this.refreshStudentView();
    this.cdr.detectChanges();
  }

  clearStudentSearch(): void {
    this.studentSearchQuery = '';
    this.currentPage = 1;
    this.refreshStudentView();
    this.cdr.detectChanges();
  }

  goToPage(page: number): void {
    const clamped = Math.min(Math.max(1, page), this.totalPages);
    this.currentPage = clamped;
    this.refreshStudentView();
    this.cdr.detectChanges();
  }

  onPageSizeChange(newSize: number): void {
    this.pageSize = Number(newSize) || 10;
    this.currentPage = 1;
    this.refreshStudentView();
    this.cdr.detectChanges();
  }

  toggleSection(section: FoldableSection): void {
    if (section === 'schedule') {
      this.scheduleOpen = !this.scheduleOpen;
    } else if (section === 'subjects') {
      this.subjectsOpen = !this.subjectsOpen;
    } else if (section === 'students') {
      this.studentsOpen = !this.studentsOpen;
    }
    this.cdr.detectChanges();
  }

  openAddSubjectForm(event?: Event): void {
    event?.stopPropagation();
    this.subjectsOpen = true;
    this.isAddSubjectOpen = true;
    this.subjectError = '';
    this.cdr.detectChanges();
  }

  cancelAddSubject(): void {
    this.isAddSubjectOpen = false;
    this.newSubjectName = '';
    this.newSubjectId = '';
    this.subjectError = '';
    this.cdr.detectChanges();
  }

  assignSubjectToClass(): void {
    const targetClassId = (this.classItem?.class_id || this.classId || '').trim();
    const subjectName = this.newSubjectName.trim();
    const subjectId = this.newSubjectId.trim();

    if (!targetClassId) {
      this.subjectError = 'Missing class ID.';
      this.cdr.detectChanges();
      return;
    }

    if (!subjectName) {
      this.subjectError = 'Please enter a subject name.';
      this.cdr.detectChanges();
      return;
    }

    this.isSavingSubject = true;
    this.subjectError = '';
    this.cdr.detectChanges();

    this.classesService
      .addSubjectToClass({
        class_id: targetClassId,
        subject_name: subjectName,
        subject_id: subjectId || undefined,
      })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (created) => {
          const added: ClassSubject = {
            s_no: created?.s_no,
            subject_id: String(created?.subject_id ?? subjectId).trim(),
            subject_name: String(created?.subject_name ?? subjectName).trim(),
            class_id: String(created?.class_id ?? targetClassId).trim(),
          };

          this.subjects = [...this.subjects, added].sort((a, b) =>
            a.subject_name.localeCompare(b.subject_name)
          );
          this.newSubjectName = '';
          this.newSubjectId = '';
          this.isAddSubjectOpen = false;
          this.isSavingSubject = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to assign subject:', err);
          this.subjectError =
            err?.error?.error ||
            err?.error?.message ||
            'Could not assign subject to this class.';
          this.isSavingSubject = false;
          this.cdr.detectChanges();
        },
      });
  }

  openAddStudentForm(event?: Event): void {
    event?.stopPropagation();
    this.studentsOpen = true;
    this.isAddStudentOpen = true;
    this.studentError = '';
    this.cdr.detectChanges();
  }

  cancelAddStudent(): void {
    this.isAddStudentOpen = false;
    this.studentError = '';
    this.newStudent = {
      id: '',
      fname: '',
      lname: '',
      gender: '',
      dob: '',
      address: '',
    };
    this.cdr.detectChanges();
  }

  createAndEnrollStudent(): void {
    const targetClassId = (this.classItem?.class_id || this.classId || '').trim();
    const id = this.newStudent.id.trim();
    const fname = this.newStudent.fname.trim();
    const lname = this.newStudent.lname.trim();

    if (!targetClassId) {
      this.studentError = 'Missing class ID.';
      this.cdr.detectChanges();
      return;
    }

    if (!id || !fname) {
      this.studentError = 'Student ID and first name are required.';
      this.cdr.detectChanges();
      return;
    }

    this.isSavingStudent = true;
    this.studentError = '';
    this.cdr.detectChanges();

    const params = new HttpParams().set('action', 'students');
    const payload = {
      id,
      fname,
      lname,
      gender: this.newStudent.gender.trim(),
      class_id: targetClassId,
      dob: this.newStudent.dob.trim(),
      address: this.newStudent.address.trim(),
    };

    this.http
      .post<Record<string, unknown>>(this.studentsApiUrl, payload, { params })
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (created) => {
          const createdId = String(created?.['id'] ?? id).trim();
          const createdFname = String(created?.['fname'] ?? fname).trim();
          const createdLname = String(created?.['lname'] ?? lname).trim();
          const fullName =
            String(created?.['name'] ?? created?.['full_name'] ?? '').trim() ||
            `${createdFname} ${createdLname}`.trim() ||
            createdId;

          const enrolled: ClassStudent = {
            s_no: typeof created?.['s_no'] === 'number' ? created['s_no'] : null,
            id: createdId,
            student_id: createdId,
            fname: createdFname,
            lname: createdLname,
            full_name: fullName,
            gender: String(created?.['gender'] ?? this.newStudent.gender).trim(),
            class_id: String(created?.['class_id'] ?? targetClassId).trim(),
            dob: String(created?.['dob'] ?? this.newStudent.dob).trim(),
            address: String(created?.['address'] ?? this.newStudent.address).trim(),
            reg_date: String(created?.['reg_date'] ?? '').trim(),
            status: 'Active',
          };

          this.students = [enrolled, ...this.students];
          this.currentPage = 1;
          this.refreshStudentView();
          this.cancelAddStudent();
          this.isSavingStudent = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to create student:', err);
          this.studentError =
            err?.error?.error ||
            err?.error?.message ||
            'Could not create and enroll student.';
          this.isSavingStudent = false;
          this.cdr.detectChanges();
        },
      });
  }

  reload(): void {
    if (!this.classId) {
      return;
    }
    this.isLoading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.classesService
      .getClassById(this.classId)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({
        next: (rawData) => {
          const item = this.normalizeClassDetail(rawData, this.classId);
          this.classItem = item;
          this.subjects = item?.subjects ?? [];
          this.students = item?.students ?? [];
          this.refreshStudentView();
          this.isLoading = false;
          this.cdr.detectChanges();
        },
        error: (err) => {
          console.error('Failed to reload class details:', err);
          this.errorMessage = 'Could not refresh class details.';
          this.isLoading = false;
          this.cdr.detectChanges();
        },
      });
  }

  goBack(): void {
    this.router.navigate(['/main/classes']);
  }

  viewStudentDetails(student: Record<string, any>): void {
    const studentId = String(student?.['id'] ?? student?.['student_id'] ?? '').trim();
    if (studentId) {
      this.router.navigate(['/main/students', studentId]);
    }
  }

  private normalizeClassDetail(
    raw: unknown,
    fallbackId: string
  ): (SchoolClass & { subjects?: ClassSubject[]; students?: ClassStudent[] }) | null {
    if (!raw) {
      return null;
    }

    const record = Array.isArray(raw)
      ? raw.find((row) => String(row?.class_id ?? row?.id ?? '').trim() === fallbackId) ?? null
      : (raw as Record<string, unknown>);

    const source =
      record &&
      typeof record === 'object' &&
      'data' in record &&
      record['data'] &&
      typeof record['data'] === 'object'
        ? (record['data'] as Record<string, unknown>)
        : (record as Record<string, unknown> | null);

    if (!source) {
      return null;
    }

    const resolvedId = String(source['class_id'] ?? source['id'] ?? fallbackId).trim();
    const className = String(source['className'] ?? source['class'] ?? '').trim();
    const section = String(source['section'] ?? '').trim();
    const name =
      String(source['name'] ?? '').trim() || (section ? `${className} (${section})` : className);

    const rawStudents = Array.isArray(source['students']) ? source['students'] : [];
    const normalizedStudents: ClassStudent[] = rawStudents.map((s) => {
      const st = (s ?? {}) as Record<string, unknown>;
      const fname = String(st['fname'] ?? '').trim();
      const lname = String(st['lname'] ?? '').trim();
      const id = String(st['id'] ?? st['student_id'] ?? '').trim();
      const fullName =
        String(st['full_name'] ?? st['name'] ?? '').trim() ||
        `${fname} ${lname}`.trim() ||
        id;

      return {
        s_no: typeof st['s_no'] === 'number' ? st['s_no'] : null,
        id,
        student_id: id,
        fname,
        lname,
        full_name: fullName,
        gender: String(st['gender'] ?? '').trim(),
        class_id: String(st['class_id'] ?? resolvedId).trim(),
        dob: String(st['dob'] ?? '').trim(),
        address: String(st['address'] ?? '').trim(),
        reg_date: String(st['reg_date'] ?? '').trim(),
        status: String(st['status'] ?? 'Active').trim() || 'Active',
      };
    });

    return {
      ...(source as unknown as SchoolClass),
      id: resolvedId,
      class_id: resolvedId,
      name,
      className,
      section,
      capacity: Number(source['capacity'] ?? 0) || 0,
      studentCount: Number(source['studentCount'] ?? normalizedStudents.length) || 0,
      code: String(source['code'] ?? '').trim(),
      level: String(source['level'] ?? 'Lower Secondary (Forms 1–4)').trim(),
      room: String(source['room'] ?? (section ? `Section ${section}` : 'Main Block')).trim(),
      scheduleSummary: String(source['scheduleSummary'] ?? 'Mon–Fri · 07:30–14:30').trim(),
      status: (source['status'] as SchoolClass['status']) || 'Active',
      subjects: Array.isArray(source['subjects']) ? (source['subjects'] as ClassSubject[]) : [],
      students: normalizedStudents,
    };
  }
}