import { Component, OnInit, inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface MarkRecord {
  id: number;
  className: string;
  section: string;
  session: string;
  examName: string;
  rollNo: string;
  studentName: string;
  subject: string;
  marksObtained: number;
  maxMarks: number;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-marks-page',
  styleUrl: './marks-page.css',
  templateUrl: './marks-page.html',
})
export class MarksPage implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'sproutly_student_marks';

  readonly classes = ['Form 5', 'Form 4', 'Form 3', 'Form 2', 'Form 1'];
  readonly sections = ['Sciences', 'Commercials', 'Arts'];
  readonly sessions = ['2026-27', '2025-26', '2024-25'];

  // View Marks filters
  viewClass = 'Form 5';
  viewSection = 'Sciences';
  viewSession = '2026-27';

  activeClass = 'Form 5';
  activeSection = 'Sciences';
  activeSession = '2026-27';
  examSearchFilter = '';
  showExamFilterInput = false;

  // Upload Marks form state
  showUploadForm = false;
  uploadDraft = {
    className: 'Form 5',
    section: 'Sciences',
    session: '2026-27',
    examName: 'End of Term Exam',
    rollNo: '',
    studentName: '',
    subject: '',
    marksObtained: 75,
    maxMarks: 100,
    fileName: '',
  };

  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  marks: MarkRecord[] = [];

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

  get filteredMarks(): MarkRecord[] {
    const query = this.examSearchFilter.trim().toLowerCase();
    return this.marks.filter((entry) => {
      const matchesGroup =
        entry.className === this.activeClass &&
        entry.section === this.activeSection &&
        entry.session === this.activeSession;
      if (!matchesGroup) {
        return false;
      }
      if (!query) {
        return true;
      }
      return (
        entry.examName.toLowerCase().includes(query) ||
        entry.studentName.toLowerCase().includes(query) ||
        entry.subject.toLowerCase().includes(query) ||
        entry.rollNo.toLowerCase().includes(query)
      );
    });
  }

  openUploadForm(): void {
    this.showUploadForm = true;
    this.statusMessage = '';
    this.uploadDraft.className = this.activeClass;
    this.uploadDraft.section = this.activeSection;
    this.uploadDraft.session = this.activeSession;
  }

  closeUploadForm(): void {
    this.showUploadForm = false;
    this.statusMessage = '';
  }

  onMarksFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    this.uploadDraft.fileName = file ? file.name : '';
  }

  saveMarks(): void {
    const studentName = this.uploadDraft.studentName.trim();
    const subject = this.uploadDraft.subject.trim();
    const examName = this.uploadDraft.examName.trim() || 'Term Assessment';
    const rollNo = this.uploadDraft.rollNo.trim() || '001';
    const obtained = Number(this.uploadDraft.marksObtained);
    const max = Number(this.uploadDraft.maxMarks) || 100;

    if (!studentName || !subject || Number.isNaN(obtained)) {
      this.setStatus('Please enter Student Name, Subject, and Marks.', 'error');
      return;
    }

    const created: MarkRecord = {
      id: Date.now(),
      className: this.uploadDraft.className,
      section: this.uploadDraft.section,
      session: this.uploadDraft.session,
      examName,
      rollNo,
      studentName,
      subject,
      marksObtained: obtained,
      maxMarks: max,
    };

    this.marks = [created, ...this.marks];
    this.activeClass = created.className;
    this.activeSection = created.section;
    this.activeSession = created.session;
    this.viewClass = created.className;
    this.viewSection = created.section;
    this.viewSession = created.session;

    this.uploadDraft = {
      ...this.uploadDraft,
      rollNo: '',
      studentName: '',
      subject: '',
      marksObtained: 75,
      fileName: '',
    };
    this.showUploadForm = false;
    this.persistMarks();
    this.setStatus(`Saved ${subject} marks for ${studentName}.`, 'success');
  }

  findMarks(): void {
    this.activeClass = this.viewClass;
    this.activeSection = this.viewSection;
    this.activeSession = this.viewSession;
    this.statusMessage = '';
  }

  toggleExamFilter(): void {
    this.showExamFilterInput = !this.showExamFilterInput;
    if (!this.showExamFilterInput) {
      this.examSearchFilter = '';
    }
  }

  deleteMark(id: number): void {
    this.marks = this.marks.filter((item) => item.id !== id);
    this.persistMarks();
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
        if (Array.isArray(parsed)) {
          this.marks = parsed;
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }

  private persistMarks(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.marks));
    } catch {
      // Ignore storage errors
    }
  }
}