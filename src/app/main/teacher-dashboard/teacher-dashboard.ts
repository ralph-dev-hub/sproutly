import { Component, OnInit, inject, DOCUMENT } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { StatsCardComponent } from './dashboard-cards/stats-card-component/stats-card-component';
import { NoticesCardComponent } from './dashboard-cards/notices-card-component/notices-card-component';
import { RemindersCardComponent } from './dashboard-cards/reminders-card-component/reminders-card-component';

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, StatsCardComponent, NoticesCardComponent, RemindersCardComponent],
  selector: 'app-teacher-dashboard',
  styleUrl: './teacher-dashboard.css',
  templateUrl: './teacher-dashboard.html',
})
export class TeacherDashboard implements OnInit {
  private router = inject(Router);
  private document = inject(DOCUMENT);

  sidebarOpen = true;
  searchQuery = '';
  isDarkMode = false;

  userName = 'Teacher';
  userRole = 'teacher';

  ngOnInit(): void {

  }



}