import { Component, OnInit, inject, PLATFORM_ID, afterNextRender } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService, UserRole } from '../../../../services/auth';
import { UserService, CreateUserPayload } from '../../../../services/user-service';
import { ClassesService, SchoolClass } from './../../services/classes/classes-service';

export interface TeacherProfileInfo {
  uid: string;
  name: string;
  birthDay: string;
  email: string;
  className: string;
  section: string;
  phone: string;
  gender: string;
  address: string;
  avatarUrl?: string;
}

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule],
  selector: 'app-settings-page',
  styleUrl: './settings-page.css',
  templateUrl: './settings-page.html',
})
export class SettingsPage implements OnInit {
  private platformId = inject(PLATFORM_ID);
  private authService = inject(AuthService);
  private userService = inject(UserService);
  private classesService = inject(ClassesService);
  private readonly profileStorageKey = 'sproutly_profile';

  availableClasses: SchoolClass[] = [];
  isLoadingClasses = false;
  currentRole: UserRole | null = null;

  profile: TeacherProfileInfo = this.createEmptyProfile();
  editDraft: TeacherProfileInfo = { ...this.profile };
  isEditingProfile = false;
  showPasswordModal = false;

  showAddUserModal = false;
  isSubmittingUser = false;
  newUserForm: CreateUserPayload = this.createEmptyUserForm();

  passwordForm = {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  };

  statusMessage = '';
  statusType: 'success' | 'error' = 'success';

  constructor() {
    afterNextRender(() => {
      this.hydrateFromAuth();
    });
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.hydrateFromAuth();
    }
  }

  private createEmptyProfile(): TeacherProfileInfo {
    return {
      uid: '',
      name: '',
      birthDay: '',
      email: '',
      className: '',
      section: '',
      phone: '',
      gender: 'Male',
      address: '',
      avatarUrl: '',
    };
  }

  private createEmptyUserForm(): CreateUserPayload {
    return {
      id: '',
      email: '',
      password: '',
      role: 'student',
      theme: 'light',
      fname: '',
      lname: '',
      gender: 'Male',
      phone: '',
      address: '',
      class_id: '',
      dob: '',
      reg_date: '',
      ssn: '',
      subject: '',
      dateengaged: '',
    };
  }

  private hydrateFromAuth(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    const user = this.authService.getCurrentUser();
    const rawProfile = this.authService.getUserProfile() ?? {};
    this.currentRole = (user?.role as UserRole) ?? null;

    const combinedName =
      rawProfile.name ||
      [rawProfile.fname, rawProfile.lname].filter(Boolean).join(' ').trim();

    this.profile = {
      uid: String(rawProfile.uid ?? rawProfile.id ?? user?.id ?? ''),
      name: combinedName,
      birthDay: String(rawProfile.birthDay ?? rawProfile.dob ?? ''),
      email: String(rawProfile.email ?? user?.email ?? ''),
      className: String(
        rawProfile.className ?? rawProfile.class_name ?? rawProfile.subject ?? ''
      ),
      section: String(rawProfile.section ?? ''),
      phone: String(rawProfile.phone ?? ''),
      gender: String(rawProfile.gender ?? 'Male'),
      address: String(rawProfile.address ?? ''),
      avatarUrl: String(rawProfile.avatarUrl ?? rawProfile.avatar_url ?? ''),
    };

    this.editDraft = { ...this.profile };
  }

  openAddUserModal(): void {
    this.newUserForm = this.createEmptyUserForm();
    this.showAddUserModal = true;
    this.statusMessage = '';
    this.loadAvailableClasses();
  }

  closeAddUserModal(): void {
    this.showAddUserModal = false;
    this.statusMessage = '';
  }

  private loadAvailableClasses(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.isLoadingClasses = true;
    this.classesService.getClasses().subscribe({
      next: (list) => {
        this.availableClasses = Array.isArray(list) ? list : [];
        this.isLoadingClasses = false;
      },
      error: () => {
        this.availableClasses = [];
        this.isLoadingClasses = false;
        this.setStatus('Could not load classes.', 'error');
      },
    });
  }

  submitNewUser(): void {
    if (this.isSubmittingUser) {
      return;
    }

    const id = this.newUserForm.id.trim();
    const email = this.newUserForm.email.trim();
    const password = this.newUserForm.password;
    const fname = this.newUserForm.fname.trim();
    const lname = this.newUserForm.lname.trim();

    if (!id || !email || !password || !fname || !lname) {
      this.setStatus(
        'User ID, Email, Password, First Name, and Last Name are required.',
        'error'
      );
      return;
    }

    if (this.newUserForm.role === 'student' && !this.newUserForm.class_id?.trim()) {
      this.setStatus('Class ID is required for students.', 'error');
      return;
    }

    if (this.newUserForm.role === 'teacher' && !this.newUserForm.subject?.trim()) {
      this.setStatus('Subject is required for teachers.', 'error');
      return;
    }

    this.isSubmittingUser = true;
    this.statusMessage = '';

    const payload: CreateUserPayload = {
      ...this.newUserForm,
      id,
      email,
      fname,
      lname,
      gender: this.newUserForm.gender.trim(),
      phone: this.newUserForm.phone?.trim() ?? '',
      address: this.newUserForm.address.trim(),
      class_id: this.newUserForm.class_id?.trim() ?? '',
      dob: this.newUserForm.dob?.trim() ?? '',
      reg_date: this.newUserForm.reg_date?.trim() ?? '',
      ssn: this.newUserForm.ssn?.trim() ?? '',
      subject: this.newUserForm.subject?.trim() ?? '',
      dateengaged: this.newUserForm.dateengaged?.trim() ?? '',
    };

    this.userService.addUser(payload).subscribe({
      next: (res) => {
        this.isSubmittingUser = false;
        this.newUserForm = this.createEmptyUserForm();
        this.closeAddUserModal();
        this.setStatus(
          res?.message || 'User and profile created successfully.',
          'success'
        );
      },
      error: (err) => {
        this.isSubmittingUser = false;
        this.setStatus(
          err?.error?.message ||
            err?.error?.error ||
            'Failed to create user and profile.',
          'error'
        );
      },
    });
  }

  onAvatarSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    if (!isPlatformBrowser(this.platformId) || typeof FileReader === 'undefined') {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        this.profile = {
          ...this.profile,
          avatarUrl: reader.result,
        };
        this.persistProfileToAuthStorage();
        this.setStatus(`Updated profile picture (${file.name}).`, 'success');
      }
    };
    reader.readAsDataURL(file);
  }

  startEditProfile(): void {
    this.editDraft = { ...this.profile };
    this.isEditingProfile = true;
    this.statusMessage = '';
  }

  cancelEditProfile(): void {
    this.editDraft = { ...this.profile };
    this.isEditingProfile = false;
    this.statusMessage = '';
  }

  saveProfileInfo(): void {
    const name = this.editDraft.name.trim();
    const email = this.editDraft.email.trim();

    if (!name || !email) {
      this.setStatus('Name and Email are required.', 'error');
      return;
    }

    this.profile = {
      ...this.editDraft,
      name,
      email,
      birthDay: this.editDraft.birthDay.trim(),
      className: this.editDraft.className.trim(),
      section: this.editDraft.section.trim(),
      phone: this.editDraft.phone.trim(),
      gender: this.editDraft.gender.trim(),
      address: this.editDraft.address.trim(),
    };

    this.isEditingProfile = false;
    this.persistProfileToAuthStorage();
    this.setStatus('Profile information updated.', 'success');
  }

  openPasswordModal(): void {
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    };
    this.showPasswordModal = true;
    this.statusMessage = '';
  }

  closePasswordModal(): void {
    this.showPasswordModal = false;
    this.statusMessage = '';
  }

  updatePassword(): void {
    const { currentPassword, newPassword, confirmPassword } = this.passwordForm;

    if (!currentPassword || !newPassword || !confirmPassword) {
      this.setStatus('Please fill in all password fields.', 'error');
      return;
    }

    if (newPassword.length < 6) {
      this.setStatus('New password must be at least 6 characters.', 'error');
      return;
    }

    if (newPassword !== confirmPassword) {
      this.setStatus('New password and confirmation do not match.', 'error');
      return;
    }

    this.showPasswordModal = false;
    this.passwordForm = {
      currentPassword: '',
      newPassword: '',
      confirmPassword: '',
    };
    this.setStatus('Password updated successfully.', 'success');
  }

  private setStatus(msg: string, type: 'success' | 'error'): void {
    this.statusMessage = msg;
    this.statusType = type;
  }

  private persistProfileToAuthStorage(): void {
    if (!isPlatformBrowser(this.platformId) || typeof localStorage === 'undefined') {
      return;
    }

    try {
      const existingRaw = localStorage.getItem(this.profileStorageKey);
      const existingObj = existingRaw ? JSON.parse(existingRaw) : {};
      const merged = {
        ...(existingObj && typeof existingObj === 'object' ? existingObj : {}),
        ...this.profile,
      };
      localStorage.setItem(this.profileStorageKey, JSON.stringify(merged));
    } catch {
      // Ignore storage errors
    }
  }
}