import {
  RouterOutlet,
  Router,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  Component,
  OnInit,
  inject,
  DOCUMENT,
  PLATFORM_ID,
  afterNextRender,
  ViewChild
} from '@angular/core';

import {
  CommonModule,
  isPlatformBrowser
} from '@angular/common';

import { FormsModule } from '@angular/forms';

import { StatsCardComponent } from '../teacher-dashboard/dashboard-cards/stats-card-component/stats-card-component';

import { Title } from '@angular/platform-browser';


interface StoredUser {
  name?: string;
  email?: string;
  role?: string;
  token?: string;
  authenticated?: boolean;
}


export interface UserProfile {
  id?: string;
  s_no?: number | string;
  fname?: string;
  lname?: string;
  name?: string;
  full_name?: string;
  role?: string;
  class?: string;
  section?: string;
  [key: string]: unknown;
}


@Component({
  standalone: true,
  selector: 'app-main',

  imports: [
    RouterOutlet,
    CommonModule,
    FormsModule,
    RouterLink,
    RouterLinkActive
  ],

  templateUrl: './main.html',
  styleUrl: './main.css',
})

export class Main implements OnInit {

  // ==========================================
  // DEPENDENCY INJECTION
  // ==========================================

  private router = inject(Router);

  private document = inject(DOCUMENT);

  private platformId = inject(PLATFORM_ID);

  private titleService = inject(Title);


  // ==========================================
  // USER ROLE VARIABLES
  // ==========================================

  isStudentRole = false;

  isTeacherRole = false;

  isAdminRole = false;


  // ==========================================
  // SIDEBAR AND INTERFACE VARIABLES
  // ==========================================

  sidebarOpen = true;

  searchQuery = '';

  isDarkMode = false;

  avatarMenuOpen = false;


  // ==========================================
  // USER INFORMATION
  // ==========================================

  userName = 'User';

  userRole = '';


  // ==========================================
  // CHILD COMPONENT REFERENCE
  // ==========================================

  @ViewChild(StatsCardComponent)
  statsCard?: StatsCardComponent;


  // ==========================================
  // CONSTRUCTOR
  // ==========================================

  constructor() {

    afterNextRender(() => {

      this.syncBrowserState();

    });

  }


  // ==========================================
  // COMPONENT INITIALIZATION
  // ==========================================

  ngOnInit(): void {

    if (isPlatformBrowser(this.platformId)) {

      this.syncBrowserState();

    }

  }


  // ==========================================
  // UPDATE USER ROLE
  // ==========================================

  private updateUserRole(): void {

    const role = (this.userRole || '')
      .trim()
      .toLowerCase();


    // Reset and update role flags

    this.isStudentRole = role === 'student';

    this.isTeacherRole = role === 'teacher';

    this.isAdminRole = role === 'admin';


    // Set portal title based on user role

    if (role === 'admin') {

      this.titleService.setTitle(
        'Sproutly — Admin Portal'
      );

    } else if (role === 'teacher') {

      this.titleService.setTitle(
        'Sproutly — Teacher Portal'
      );

    } else if (role === 'student') {

      this.titleService.setTitle(
        'Sproutly — Student Portal'
      );

    } else {

      this.titleService.setTitle(
        'Sproutly — Portal'
      );

    }

  }


  // ==========================================
  // GET LOCAL STORAGE ITEM
  // ==========================================

  private getStorageItem(
    key: string
  ): string | null {

    if (!isPlatformBrowser(this.platformId)) {

      return null;

    }

    try {

      return localStorage.getItem(key);

    } catch {

      return null;

    }

  }


  // ==========================================
  // SET LOCAL STORAGE ITEM
  // ==========================================

  private setStorageItem(
    key: string,
    value: string
  ): void {

    if (!isPlatformBrowser(this.platformId)) {

      return;

    }

    try {

      localStorage.setItem(key, value);

    } catch {

      // Storage unavailable

    }

  }


  // ==========================================
  // REMOVE LOCAL STORAGE ITEM
  // ==========================================

  private removeStorageItem(
    key: string
  ): void {

    if (!isPlatformBrowser(this.platformId)) {

      return;

    }

    try {

      localStorage.removeItem(key);

    } catch {

      // Storage unavailable

    }

  }


  // ==========================================
  // VALIDATE USER SESSION
  // ==========================================

  private isValidSession(
    rawUser: string | null
  ): StoredUser | null {

    if (!rawUser) {

      return null;

    }

    try {

      const parsed = JSON.parse(
        rawUser
      ) as StoredUser;


      if (
        !parsed ||
        typeof parsed !== 'object' ||
        Array.isArray(parsed)
      ) {

        return null;

      }


      const hasIdentity = Boolean(
        parsed.email || parsed.name
      );


      const explicitlyLoggedOut =
        parsed.authenticated === false;


      if (
        !hasIdentity ||
        explicitlyLoggedOut
      ) {

        return null;

      }


      return parsed;

    } catch {

      return null;

    }

  }


  // ==========================================
  // REDIRECT TO LOGIN
  // ==========================================

  private redirectToLogin(): void {

    this.removeStorageItem(
      'sproutly_user'
    );


    this.router.navigateByUrl(
      '/login'
    ).catch(() => {

      if (isPlatformBrowser(this.platformId)) {

        window.location.href = '/login';

      }

    });

  }


  // ==========================================
  // SYNCHRONIZE BROWSER STATE
  // ==========================================

  private syncBrowserState(): void {

    if (!isPlatformBrowser(this.platformId)) {

      return;

    }


    // Retrieve saved user session

    const savedUser = this.getStorageItem(
      'sproutly_user'
    );


    // Validate saved session

    const validUser = this.isValidSession(
      savedUser
    );


    // Redirect if no valid session exists

    if (!validUser) {

      this.redirectToLogin();

      return;

    }


    // ======================================
    // LOAD USER INFORMATION
    // ======================================

    this.userName =
      validUser.name ||
      validUser.email ||
      'User';


    this.userRole = (
      validUser.role || ''
    )
      .trim()
      .toLowerCase();


    // ======================================
    // UPDATE ROLE FLAGS AND PORTAL TITLE
    // ======================================

    this.updateUserRole();


    // ======================================
    // LOAD SAVED THEME
    // ======================================

    const savedTheme = this.getStorageItem(
      'sproutly_theme'
    );


    this.isDarkMode =
      savedTheme === 'dark';


    // Apply dark mode

    this.document.documentElement.classList.toggle(
      'dark-theme',
      this.isDarkMode
    );

  }


  // ==========================================
  // TOGGLE SIDEBAR
  // ==========================================

  toggleSidebar(): void {

    this.sidebarOpen = !this.sidebarOpen;

  }


  // ==========================================
  // TOGGLE DARK MODE
  // ==========================================

  toggleTheme(): void {

    this.isDarkMode = !this.isDarkMode;


    // Apply or remove dark theme

    this.document.documentElement.classList.toggle(
      'dark-theme',
      this.isDarkMode
    );


    // Save selected theme

    this.setStorageItem(
      'sproutly_theme',
      this.isDarkMode ? 'dark' : 'light'
    );

  }


  // ==========================================
  // TOGGLE AVATAR MENU
  // ==========================================

  toggleAvatarMenu(
    event: Event
  ): void {

    event.preventDefault();

    event.stopPropagation();


    this.avatarMenuOpen =
      !this.avatarMenuOpen;

  }


  // ==========================================
  // CLOSE AVATAR MENU
  // ==========================================

  closeAvatarMenu(): void {

    this.avatarMenuOpen = false;

  }


  // ==========================================
  // LOGOUT USER
  // ==========================================

  logout(
    event?: Event
  ): void {

    if (event) {

      event.preventDefault();

      event.stopPropagation();

    }


    // Close avatar menu

    this.avatarMenuOpen = false;


    // Remove stored user information

    this.removeStorageItem(
      'sproutly_user'
    );


    this.removeStorageItem(
      'sproutly_profile'
    );


    // Reset user information

    this.userName = 'User';

    this.userRole = '';


    // Reset role flags

    this.isAdminRole = false;

    this.isTeacherRole = false;

    this.isStudentRole = false;


    // Redirect to login page

    this.router.navigateByUrl(
      '/login'
    ).catch(() => {

      if (isPlatformBrowser(this.platformId)) {

        window.location.href = '/login';

      }

    });

  }

}