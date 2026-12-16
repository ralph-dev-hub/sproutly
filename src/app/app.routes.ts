import { Component } from '@angular/core';
import { Routes } from '@angular/router';

import { Welcome } from './welcome/welcome';
import { About } from './about/about';
import { Login } from './login/login';

import { Main } from './main/main/main';

// DASHBOARDS
import { AdminDashboard } from './main/admin-dashboard/admin-dashboard';
import { TeacherDashboard } from './main/teacher-dashboard/teacher-dashboard';
import { StudentDashboard } from './main/student-dashboard/student-dashboard';
import { ParentDashboard } from './main/parent-dashboard/parent-dashboard';

// TEACHER PAGES
import { StudentsPage } from './main/teacher-dashboard/pages/students-page/students-page';
import { AttendancePage } from './main/teacher-dashboard/pages/attendance-page/attendance-page';
import { NoticeBoardPage } from './main/teacher-dashboard/pages/notice-board-page/notice-board-page';
import { TimetablePage } from './main/teacher-dashboard/pages/timetable-page/timetable-page';
import { SyllabusPage } from './main/teacher-dashboard/pages/syllabus-page/syllabus-page';
import { NotesPage } from './main/teacher-dashboard/pages/notes-page/notes-page';
import { MarksPage } from './main/teacher-dashboard/pages/marks-page/marks-page';
import { LeavesPage } from './main/teacher-dashboard/pages/leaves-page/leaves-page';
import { SettingsPage } from './main/teacher-dashboard/pages/settings-page/settings-page';
import { ClassesPage } from './main/teacher-dashboard/pages/classes-page/classes-page';

// STUDENT DETAILS
import { StudentDetailsPage } from './main/student-dashboard/student-details-page/student-details-page';

// CLASS DETAILS
import { ClassDetailPage } from './main/teacher-dashboard/pages/classes-page/class-detail-page/class-detail-page';


// ==========================================
// TEMPORARY STUDENT COMPONENTS
// ==========================================

@Component({
  selector: 'app-temp-student-attendance',
  standalone: true,
  template: `
    <div>
      <h3>Attendance</h3>
      <p>Temporary attendance view for this student.</p>
    </div>
  `,
})
class TempStudentAttendanceComponent {}


@Component({
  selector: 'app-temp-student-syllabus',
  standalone: true,
  template: `
    <div>
      <h3>Syllabus</h3>
      <p>Temporary syllabus view for this student.</p>
    </div>
  `,
})
class TempStudentSyllabusComponent {}


@Component({
  selector: 'app-temp-student-fees-status',
  standalone: true,
  template: `
    <div>
      <h3>Fees Status</h3>
      <p>Temporary fees status view for this student.</p>
    </div>
  `,
})
class TempStudentFeesStatusComponent {}


@Component({
  selector: 'app-temp-student-reports',
  standalone: true,
  template: `
    <div>
      <h3>Reports</h3>
      <p>Temporary reports view for this student.</p>
    </div>
  `,
})
class TempStudentReportsComponent {}


// ==========================================
// TEMPORARY ADMIN COMPONENTS
// ==========================================

@Component({
  selector: 'app-admin-users',
  standalone: true,
  template: `
    <div>
      <h3>User Management</h3>
      <p>Manage system users and their roles.</p>
    </div>
  `,
})
class AdminUsersPage {}


@Component({
  selector: 'app-admin-teachers',
  standalone: true,
  template: `
    <div>
      <h3>Teachers and Staff</h3>
      <p>Manage teachers and staff records.</p>
    </div>
  `,
})
class AdminTeachersPage {}


@Component({
  selector: 'app-admin-subjects',
  standalone: true,
  template: `
    <div>
      <h3>Subjects Management</h3>
      <p>Manage school subjects.</p>
    </div>
  `,
})
class AdminSubjectsPage {}


@Component({
  selector: 'app-admin-fees',
  standalone: true,
  template: `
    <div>
      <h3>Fees Management</h3>
      <p>Manage school fees, payments and balances.</p>
    </div>
  `,
})
class AdminFeesPage {}


@Component({
  selector: 'app-admin-reports',
  standalone: true,
  template: `
    <div>
      <h3>Reports and Analytics</h3>
      <p>View school reports and analytics.</p>
    </div>
  `,
})
class AdminReportsPage {}


// ==========================================
// APPLICATION ROUTES
// ==========================================

export const routes: Routes = [

  // PUBLIC ROUTES
  {
    path: '',
    component: Welcome
  },

  {
    path: 'about',
    component: About
  },

  {
    path: 'login',
    component: Login
  },


  // ========================================
  // MAIN APPLICATION
  // ========================================

  {
    path: 'main',
    component: Main,

    children: [

      // ====================================
      // DASHBOARD ROUTES
      // ====================================

      {
        path: 'admin-dashboard',
        component: AdminDashboard
      },

      {
        path: 'teacher-dashboard',
        component: TeacherDashboard
      },

      {
        path: 'student-dashboard',
        component: StudentDashboard
      },

      {
        path: 'parent-dashboard',
        component: ParentDashboard
      },


      // ====================================
      // ADMIN MODULE ROUTES
      // ====================================

      {
        path: 'users',
        component: AdminUsersPage
      },

      {
        path: 'teachers',
        component: AdminTeachersPage
      },

      {
        path: 'subjects',
        component: AdminSubjectsPage
      },

      {
        path: 'fees',
        component: AdminFeesPage
      },

      {
        path: 'reports',
        component: AdminReportsPage
      },


      // ====================================
      // STUDENT DETAILS ROUTES
      // ====================================

      {
        path: 'students/:id',
        component: StudentDetailsPage,

        children: [

          {
            path: '',
            redirectTo: 'attendance',
            pathMatch: 'full'
          },

          {
            path: 'attendance',
            component: TempStudentAttendanceComponent
          },

          {
            path: 'syllabus',
            component: TempStudentSyllabusComponent
          },

          {
            path: 'fees-status',
            component: TempStudentFeesStatusComponent
          },

          {
            path: 'reports',
            component: TempStudentReportsComponent
          }

        ]
      },


      // ====================================
      // CLASS DETAILS
      // ====================================

      {
        path: 'classes/:class_id',
        component: ClassDetailPage
      },


      // ====================================
      // SHARED TEACHER / ADMIN MODULE ROUTES
      // ====================================

      {
        path: 'classes',
        component: ClassesPage
      },

      {
        path: 'students',
        component: StudentsPage
      },

      {
        path: 'attendance',
        component: AttendancePage
      },

      {
        path: 'notice-board',
        component: NoticeBoardPage
      },

      {
        path: 'timetable',
        component: TimetablePage
      },

      {
        path: 'syllabus',
        component: SyllabusPage
      },

      {
        path: 'notes',
        component: NotesPage
      },

      {
        path: 'marks',
        component: MarksPage
      },

      {
        path: 'leaves',
        component: LeavesPage
      },

      {
        path: 'settings',
        component: SettingsPage
      },


      // ====================================
      // DEFAULT MAIN ROUTE
      // ====================================

      {
        path: '',
        redirectTo: 'teacher-dashboard',
        pathMatch: 'full'
      }

    ]
  },


  // ========================================
  // FALLBACK ROUTE
  // ========================================

  {
    path: '**',
    redirectTo: ''
  }

];