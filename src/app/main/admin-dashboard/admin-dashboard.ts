import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

type Tone = 'burgundy' | 'orange' | 'blue' | 'green';

interface Stat {
  icon: string;
  tone: Tone;
  value: string;
  label: string;
}

interface AdminAction {
  icon: string;
  tone: Tone;
  accent: Exclude<Tone, 'green'>;
  badge: string;
  title: string;
  description: string;
  note: string;
  button: string;
  link: string;
}

interface Approval {
  id: number;
  icon: string;
  tone: Tone;
  title: string;
  detail: string;
  approveLabel: string;
}

interface WeekBar {
  label: string;
  value: number; // percentage of chart height
}

@Component({
  imports: [RouterLink],
  selector: 'app-admin-dashboard',
  styleUrl: './admin-dashboard.css',
  templateUrl: './admin-dashboard.html',
})
export class AdminDashboard {
  readonly adminName = 'Administrator';

  readonly stats: Stat[] = [
    { icon: 'fa-user-graduate', tone: 'blue', value: '1,248', label: 'Enrolled students' },
    { icon: 'fa-clipboard-check', tone: 'green', value: '94.2%', label: 'Attendance today' },
    { icon: 'fa-sack-dollar', tone: 'orange', value: '$18,430', label: 'Fees collected this term' },
    { icon: 'fa-triangle-exclamation', tone: 'burgundy', value: '$6,980', label: 'Fees outstanding' },
  ];

  readonly pendingApplications = 23;

  readonly actions: AdminAction[] = [
    {
      icon: 'fa-user-plus', tone: 'burgundy', accent: 'burgundy', badge: '23 pending',
      title: 'Online admissions',
      description: 'Check uploaded documents, approve applications and register accepted learners.',
      note: 'Oldest: 6 days', button: 'Review', link: '/admin/admissions',
    },
    {
      icon: 'fa-file-invoice-dollar', tone: 'orange', accent: 'orange', badge: '41 overdue',
      title: 'Payments and invoices',
      description: 'Confirm EcoCash, OneMoney and bank transfers, then issue receipts.',
      note: '9 to confirm', button: 'Open payments', link: '/admin/payments',
    },
    {
      icon: 'fa-calendar-xmark', tone: 'blue', accent: 'blue', badge: '3 conflicts',
      title: 'Timetable conflicts',
      description: "Fix double-booked teachers and rooms before Monday's schedule goes live.",
      note: 'Form 3 and Form 4', button: 'Resolve', link: '/admin/timetable',
    },
    {
      icon: 'fa-comment-sms', tone: 'orange', accent: 'orange', badge: 'Ready to send',
      title: 'Fee reminders',
      description: 'Send SMS, email or WhatsApp reminders to parents with outstanding balances.',
      note: '41 parents', button: 'Send reminders', link: '/admin/notifications',
    },
    {
      icon: 'fa-hourglass-half', tone: 'burgundy', accent: 'burgundy', badge: '7 requests',
      title: 'Staff leave and contracts',
      description: 'Approve leave requests and renew contracts that expire this month.',
      note: '2 contracts expiring', button: 'Review', link: '/admin/staff',
    },
    {
      icon: 'fa-file-pdf', tone: 'blue', accent: 'blue', badge: 'Term 3',
      title: 'Report cards',
      description: 'Check teacher comments and publish branded ZIMSEC or Cambridge reports.',
      note: '8 of 32 classes ready', button: 'Check reports', link: '/admin/reports',
    },
    {
      icon: 'fa-gavel', tone: 'orange', accent: 'orange', badge: '5 open',
      title: 'Discipline cases',
      description: 'Follow up open incidents and record interventions agreed with parents.',
      note: '2 need a meeting', button: 'View cases', link: '/admin/discipline',
    },
    {
      icon: 'fa-rotate', tone: 'green', accent: 'blue', badge: '12 waiting',
      title: 'Offline attendance sync',
      description: 'Attendance captured without internet is waiting to sync to the main register.',
      note: 'Last sync: yesterday', button: 'Sync now', link: '/admin/attendance',
    },
    {
      icon: 'fa-wand-magic-sparkles', tone: 'burgundy', accent: 'burgundy', badge: '4 alerts',
      title: 'Academic insights',
      description: 'See learners whose marks are falling and the interventions suggested for them.',
      note: 'Mathematics, Form 2', button: 'See insights', link: '/admin/insights',
    },
  ];

  approvals: Approval[] = [
    { id: 1, icon: 'fa-user-plus', tone: 'orange', title: 'Tanaka Moyo · Form 1 application', detail: 'Birth certificate and report uploaded', approveLabel: 'Approve' },
    { id: 2, icon: 'fa-plane-departure', tone: 'blue', title: 'Mrs. Chikwanha · Leave request', detail: '3 days, from 18 Dec', approveLabel: 'Approve' },
    { id: 3, icon: 'fa-mobile-screen', tone: 'burgundy', title: 'EcoCash payment · $120.00', detail: 'Reference does not match an invoice', approveLabel: 'Match' },
    { id: 4, icon: 'fa-user-plus', tone: 'orange', title: 'Rudo Ncube · Grade 7 application', detail: 'Missing immunisation card', approveLabel: 'Request' },
  ];

  readonly weeklyFees: WeekBar[] = [
    { label: 'W1', value: 45 },
    { label: 'W2', value: 62 },
    { label: 'W3', value: 38 },
    { label: 'W4', value: 80 },
    { label: 'W5', value: 70 },
    { label: 'W6', value: 95 },
  ];

  resolveApproval(id: number): void {
    // TODO: call your API here, then remove the item once it succeeds.
    this.approvals = this.approvals.filter((a) => a.id !== id);
  }
}