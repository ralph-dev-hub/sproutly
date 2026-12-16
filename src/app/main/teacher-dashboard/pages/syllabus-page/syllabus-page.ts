import { Component, OnInit, inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface SyllabusDocument {
  id: number;
  className: string;
  subject: string;
  fileName: string;
  fileMeta: string;
  uploadedAt: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-syllabus-page',
  styleUrl: './syllabus-page.css',
  templateUrl: './syllabus-page.html',
})
export class SyllabusPage implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'sproutly_syllabus_docs';

  readonly classes = ['Form 5', 'Form 4', 'Form 3', 'Form 2', 'Form 1'];

  selectedClass = 'Form 5';
  activeClass = 'Form 5';

  showUploadPanel = false;
  uploadDraft = {
    className: 'Form 5',
    subject: '',
    fileName: '',
    fileMeta: '',
  };

  activeDoc: SyllabusDocument | null = null;
  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  documents: SyllabusDocument[] = [
    {
      id: 1,
      className: 'Form 5',
      subject: 'Pure Mathematics',
      fileName: 'form-5-pure-maths-syllabus.pdf',
      fileMeta: '1.4MB (pdf)',
      uploadedAt: '10 Nov, 2026',
    },
    {
      id: 2,
      className: 'Form 5',
      subject: 'Physics',
      fileName: 'form-5-physics-syllabus.pdf',
      fileMeta: '920KB (pdf)',
      uploadedAt: '12 Nov, 2026',
    },
    {
      id: 3,
      className: 'Form 5',
      subject: 'Chemistry',
      fileName: 'form-5-chemistry-syllabus.pdf',
      fileMeta: '1.1MB (pdf)',
      uploadedAt: '14 Nov, 2026',
    },
    {
      id: 4,
      className: 'Form 4',
      subject: 'Combined Science',
      fileName: 'form-4-combined-science.pdf',
      fileMeta: '840KB (pdf)',
      uploadedAt: '15 Nov, 2026',
    },
  ];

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

  get filteredSyllabi(): SyllabusDocument[] {
    return this.documents.filter((doc) => doc.className === this.activeClass);
  }

  findSyllabus(): void {
    this.activeClass = this.selectedClass;
    this.uploadDraft.className = this.selectedClass;
    this.activeDoc = null;
    this.statusMessage = '';
  }

  toggleUploadPanel(): void {
    this.showUploadPanel = !this.showUploadPanel;
    this.uploadDraft.className = this.activeClass;
    this.statusMessage = '';
  }

  onFileChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      this.uploadDraft.fileName = '';
      this.uploadDraft.fileMeta = '';
      return;
    }

    const kb = Math.max(1, Math.round(file.size / 1024));
    const metaSize = kb >= 1024 ? `${(kb / 1024).toFixed(1)}MB` : `${kb}KB`;
    const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : 'file';

    this.uploadDraft.fileName = file.name;
    this.uploadDraft.fileMeta = `${metaSize} (${ext})`;
  }

  uploadSyllabus(): void {
    const subject = this.uploadDraft.subject.trim();
    const className = this.uploadDraft.className.trim();

    if (!subject || !className) {
      this.setStatus('Please enter a Subject and select a Class.', 'error');
      return;
    }

    const formattedDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const slugSubject = subject.toLowerCase().replace(/\s+/g, '-');
    const created: SyllabusDocument = {
      id: Date.now(),
      className,
      subject,
      fileName: this.uploadDraft.fileName || `${slugSubject}-syllabus.pdf`,
      fileMeta: this.uploadDraft.fileMeta || '480KB (pdf)',
      uploadedAt: formattedDate,
    };

    this.documents = [created, ...this.documents];
    this.activeClass = className;
    this.selectedClass = className;
    this.uploadDraft = {
      className,
      subject: '',
      fileName: '',
      fileMeta: '',
    };
    this.showUploadPanel = false;
    this.persistDocuments();
    this.setStatus(`Uploaded ${subject} syllabus for ${className}.`, 'success');
  }

  viewSyllabus(doc: SyllabusDocument): void {
    this.activeDoc = doc;
  }

  closePreview(): void {
    this.activeDoc = null;
  }

  downloadSyllabus(doc: SyllabusDocument): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const content = `Class: ${doc.className}\nSubject: ${doc.subject}\nFile: ${doc.fileName}\nUploaded: ${doc.uploadedAt}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `${doc.fileName.replace(/\.[^/.]+$/, '')}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  deleteSyllabus(id: number): void {
    const target = this.documents.find((d) => d.id === id);
    this.documents = this.documents.filter((d) => d.id !== id);
    if (this.activeDoc?.id === id) {
      this.activeDoc = null;
    }
    this.persistDocuments();
    if (target) {
      this.setStatus(`Removed ${target.subject} syllabus for ${target.className}.`, 'success');
    }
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
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.documents = parsed;
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }

  private persistDocuments(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.documents));
    } catch {
      // Ignore storage errors
    }
  }
}