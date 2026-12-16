import { Component, OnInit, inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface StudyNote {
  id: number;
  className: string;
  subject: string;
  title: string;
  fileName: string;
  fileMeta: string;
  uploadedAt: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-notes-page',
  styleUrl: './notes-page.css',
  templateUrl: './notes-page.html',
})
export class NotesPage implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'sproutly_study_notes';

  readonly classes = ['Form 5', 'Form 4', 'Form 3', 'Form 2', 'Form 1'];

  selectedClass = 'Form 5';
  activeClass = 'Form 5';

  showUploadPanel = false;
  uploadDraft = {
    className: 'Form 5',
    subject: '',
    title: '',
    fileName: '',
    fileMeta: '',
  };

  activeNote: StudyNote | null = null;
  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  notes: StudyNote[] = [];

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

  get filteredNotes(): StudyNote[] {
    return this.notes.filter((note) => note.className === this.activeClass);
  }

  findNotes(): void {
    this.activeClass = this.selectedClass;
    this.uploadDraft.className = this.selectedClass;
    this.activeNote = null;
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
    const sizeLabel = kb >= 1024 ? `${(kb / 1024).toFixed(1)}MB` : `${kb}KB`;
    const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : 'file';

    this.uploadDraft.fileName = file.name;
    this.uploadDraft.fileMeta = `${sizeLabel} (${ext})`;
  }

  uploadNote(): void {
    const className = this.uploadDraft.className.trim();
    const subject = this.uploadDraft.subject.trim();
    const title = this.uploadDraft.title.trim() || `${subject} Notes`;

    if (!className || !subject) {
      this.setStatus('Please select a Class and enter a Subject.', 'error');
      return;
    }

    const formattedDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const slug = title.toLowerCase().replace(/\s+/g, '-');
    const created: StudyNote = {
      id: Date.now(),
      className,
      subject,
      title,
      fileName: this.uploadDraft.fileName || `${slug}.pdf`,
      fileMeta: this.uploadDraft.fileMeta || '320KB (pdf)',
      uploadedAt: formattedDate,
    };

    this.notes = [created, ...this.notes];
    this.activeClass = className;
    this.selectedClass = className;
    this.uploadDraft = {
      className,
      subject: '',
      title: '',
      fileName: '',
      fileMeta: '',
    };
    this.showUploadPanel = false;
    this.persistNotes();
    this.setStatus(`Uploaded "${created.title}" for ${className}.`, 'success');
  }

  viewNote(note: StudyNote): void {
    this.activeNote = note;
  }

  closePreview(): void {
    this.activeNote = null;
  }

  downloadNote(note: StudyNote): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const content = `Title: ${note.title}\nClass: ${note.className}\nSubject: ${note.subject}\nFile: ${note.fileName}\nUploaded: ${note.uploadedAt}\n`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${note.fileName.replace(/\.[^/.]+$/, '')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  deleteNote(id: number): void {
    const target = this.notes.find((n) => n.id === id);
    this.notes = this.notes.filter((n) => n.id !== id);
    if (this.activeNote?.id === id) {
      this.activeNote = null;
    }
    this.persistNotes();
    if (target) {
      this.setStatus(`Deleted "${target.title}".`, 'success');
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
        if (Array.isArray(parsed)) {
          this.notes = parsed;
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }

  private persistNotes(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.notes));
    } catch {
      // Ignore storage errors
    }
  }
}
