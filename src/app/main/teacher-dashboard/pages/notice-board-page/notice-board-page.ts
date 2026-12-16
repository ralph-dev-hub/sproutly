import { Component, OnInit, inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

export type NoticeImportance = 'low' | 'medium' | 'high';

export interface NoticeItem {
  id: number;
  title: string;
  body: string;
  date: string;
  importance: NoticeImportance;
  color: string;
  fileName?: string;
  fileSizeLabel?: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-notice-board-page',
  styleUrl: './notice-board-page.css',
  templateUrl: './notice-board-page.html',
})
export class NoticeBoardPage implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'sproutly_notices';
  private readonly colorToImportance: Record<string, NoticeImportance> = {
    '#4ade80': 'low',
    '#facc15': 'medium',
    '#ff4d5a': 'high',
  };
  
  onImportanceColorChange(color: string): void {
    this.draft.color = color;
    this.draft.importance = this.colorToImportance[color] ?? 'low';
  }

  draft = {
    title: '',
    body: '',
    importance: 'low' as NoticeImportance,
    color: '#4ade80',
    fileName: '',
    fileSizeLabel: '',
  };

  editingId: number | null = null;
  activeNotice: NoticeItem | null = null;
  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  notices: NoticeItem[] = [
    {
      id: 1,
      title: 'Welcome to term 3',
      body: 'I am grateful to welcome you back to the final term of the year. Keep doing well in your studies',
      date: '17 Nov, 2026',
      importance: 'medium',
      color: '#facc15',
      fileName: 'term-3-welcome.pdf',
      fileSizeLabel: '518KB (pdf)',
    },
    {
      id: 2,
      title: 'Holiday notice',
      body: 'Enjoy your holidays',
      date: '19 Jun, 2024',
      importance: 'low',
      color: '#4ade80',
      fileName: 'holiday-schedule.png',
      fileSizeLabel: '91KB (png)',
    },
    {
      id: 3,
      title: 'Title 2',
      body: 'Body 2',
      date: '19 Jun, 2024',
      importance: 'high',
      color: '#ff4d5a',
      fileName: 'notice-2.png',
      fileSizeLabel: '7KB (png)',
    },
    {
      id: 4,
      title: 'Notice title',
      body: 'Body',
      date: '19 Jun, 2024',
      importance: 'medium',
      color: '#facc15',
      fileName: 'general-notice.png',
      fileSizeLabel: '474KB (png)',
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

  setImportance(level: NoticeImportance): void {
    this.draft.importance = level;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      this.draft.fileName = '';
      this.draft.fileSizeLabel = '';
      return;
    }

    const kb = Math.max(1, Math.round(file.size / 1024));
    const ext = file.name.includes('.') ? file.name.split('.').pop()?.toLowerCase() : 'file';
    this.draft.fileName = file.name;
    this.draft.fileSizeLabel = `${kb}KB (${ext})`;
  }

  saveNotice(): void {
    const title = this.draft.title.trim();
    const body = this.draft.body.trim();

    if (!title || !body) {
      this.setStatus('Please enter both a Notice Title and Notice Body.', 'error');
      return;
    }

    const formattedDate = new Date().toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    if (this.editingId !== null) {
      this.notices = this.notices.map((item) =>
        item.id === this.editingId
          ? {
              ...item,
              title,
              body,
              importance: this.draft.importance,
              fileName: this.draft.fileName || item.fileName,
              fileSizeLabel: this.draft.fileSizeLabel || item.fileSizeLabel,
            }
          : item
      );
      this.setStatus(`Updated notice "${title}".`, 'success');
      this.editingId = null;
    } else {
      const created: NoticeItem = {
        id: Date.now(),
        title,
        body,
        date: formattedDate,
        importance: this.draft.importance,
        color: this.draft.color || '#4ade80',
        fileName: this.draft.fileName || undefined,
        fileSizeLabel: this.draft.fileSizeLabel || '12KB (txt)',
      };
      this.notices = [created, ...this.notices];
      this.setStatus(`Published notice "${title}".`, 'success');
    }

    this.resetDraft();
    this.persistNotices();
  }

  startEdit(notice: NoticeItem): void {
    this.editingId = notice.id;
    this.draft = {
      title: notice.title,
      body: notice.body,
      importance: notice.importance,
      color: this.draft.color || '#4ade80',
      fileName: notice.fileName || '',
      fileSizeLabel: notice.fileSizeLabel || '',
    };
    this.statusMessage = `Editing "${notice.title}". Switch to Create Notice tab to update.`;
    this.statusType = 'success';
  }

  deleteNotice(id: number): void {
    const target = this.notices.find((n) => n.id === id);
    this.notices = this.notices.filter((n) => n.id !== id);
    if (this.activeNotice?.id === id) {
      this.activeNotice = null;
    }
    if (this.editingId === id) {
      this.editingId = null;
      this.resetDraft();
    }
    this.persistNotices();
    if (target) {
      this.setStatus(`Deleted notice "${target.title}".`, 'success');
    }
  }

  viewNotice(notice: NoticeItem): void {
    this.activeNotice = notice;
  }

  closePreview(): void {
    this.activeNotice = null;
  }

  downloadNotice(notice: NoticeItem): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const content = `${notice.title}\nDate: ${notice.date}\nImportance: ${notice.importance}\n\n${notice.body}`;
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${notice.title.toLowerCase().replace(/\s+/g, '-')}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  }

  private resetDraft(): void {
    this.draft = {
      title: '',
      body: '',
      importance: 'low',
      color: this.draft.color || '#4ade80',
      fileName: '',
      fileSizeLabel: '',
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
        if (Array.isArray(parsed) && parsed.length > 0) {
          this.notices = parsed;
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }

  private persistNotices(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.notices));
    } catch {
      // Ignore storage errors
    }
  }
}