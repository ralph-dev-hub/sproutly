import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  StudentRecord,
  StudentSubjectItem,
} from '../../services/students/student-details-service';

@Component({
  imports: [CommonModule],
  selector: 'app-subject-detail-panel',
  styleUrl: './subject-detail-panel.css',
  templateUrl: './subject-detail-panel.html',
})
export class SubjectDetailPanel {
  @Input() subject: StudentSubjectItem | null = null;
  @Input() student: StudentRecord | null = null;
  @Input() onClose?: () => void;

  clearSelection(): void {
    this.onClose?.();
  }
}
