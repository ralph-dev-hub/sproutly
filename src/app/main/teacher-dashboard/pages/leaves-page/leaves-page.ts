import { Component, OnInit, inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: number;
  leaveType: string;
  submittedDate: string;
  status: LeaveStatus;
  description: string;
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-leaves-page',
  styleUrl: './leaves-page.css',
  templateUrl: './leaves-page.html',
})
export class LeavesPage implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'sproutly_leave_requests';
  private readonly pageSize = 5;

  readonly leaveTypes = [
    'Casual Leave',
    'Medical Leave',
    'Annual Leave',
    'Maternity / Paternity Leave',
    'Emergency Leave',
  ];

  newLeave = {
    leaveType: '',
    description: '',
    startDate: '',
    endDate: '',
  };

  expandedId: number | null = 2;
  currentPage = 1;
  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  leaves: LeaveRequest[] = [
    {
      id: 1,
      leaveType: 'Casual Leave',
      submittedDate: '19 Jun, 2024',
      status: 'approved',
      description: 'Attending a family event out of town.',
      startDate: '2024-06-21',
      endDate: '2024-06-22',
      dateRangeLabel: 'June 21, 2024 - June 22, 2024',
    },
    {
      id: 2,
      leaveType: 'Medical Leave',
      submittedDate: '19 Jun, 2024',
      status: 'rejected',
      description: 'accept my leave otherwise .......',
      startDate: '2024-06-20',
      endDate: '2024-06-27',
      dateRangeLabel: 'June 20, 2024 - June 27, 2024',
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

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.leaves.length / this.pageSize));
  }

  get paginatedLeaves(): LeaveRequest[] {
    const safePage = Math.min(Math.max(1, this.currentPage), this.totalPages);
    const start = (safePage - 1) * this.pageSize;
    return this.leaves.slice(start, start + this.pageSize);
  }

  toggleExpand(id: number): void {
    this.expandedId = this.expandedId === id ? null : id;
  }

  submitLeave(): void {
    const leaveType = this.newLeave.leaveType.trim();
    const description = this.newLeave.description.trim();
    const startDate = this.newLeave.startDate;
    const endDate = this.newLeave.endDate;

    if (!leaveType || !description || !startDate || !endDate) {
      this.setStatus('Please complete Leave Type, Leave Description, Start Date, and End Date.', 'error');
      return;
    }

    if (endDate < startDate) {
      this.setStatus('End Date cannot be earlier than Start Date.', 'error');
      return;
    }

    const now = new Date();
    const submittedDate = now.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    const formattedStart = this.formatLongDate(startDate);
    const formattedEnd = this.formatLongDate(endDate);

    const created: LeaveRequest = {
      id: Date.now(),
      leaveType,
      submittedDate,
      status: 'pending',
      description,
      startDate,
      endDate,
      dateRangeLabel: `${formattedStart} - ${formattedEnd}`,
    };

    this.leaves = [created, ...this.leaves];
    this.expandedId = created.id;
    this.currentPage = 1;
    this.newLeave = {
      leaveType: '',
      description: '',
      startDate: '',
      endDate: '',
    };

    this.persistLeaves();
    this.setStatus(`Submitted ${leaveType} request.`, 'success');
  }

  deleteLeave(id: number, event?: Event): void {
    event?.stopPropagation();
    const target = this.leaves.find((item) => item.id === id);
    this.leaves = this.leaves.filter((item) => item.id !== id);
    if (this.expandedId === id) {
      this.expandedId = this.leaves[0]?.id ?? null;
    }
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
    this.persistLeaves();
    if (target) {
      this.setStatus(`Deleted ${target.leaveType} request.`, 'success');
    }
  }

  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage -= 1;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage += 1;
    }
  }

  private formatLongDate(isoDate: string): string {
    const parts = isoDate.split('-').map(Number);
    if (parts.length !== 3 || parts.some(Number.isNaN)) {
      return isoDate;
    }
    const dateObj = new Date(parts[0], parts[1] - 1, parts[2]);
    return dateObj.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    });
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
          this.leaves = parsed;
          this.expandedId = parsed[1]?.id ?? parsed[0]?.id ?? null;
        }
      }
    } catch {
      // Ignore malformed storage entries
    }
  }

  private persistLeaves(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(this.leaves));
    } catch {
      // Ignore storage errors
    }
  }

}
