import {
  Component,
  OnInit,
  inject,
  DOCUMENT,
  PLATFORM_ID,
  afterNextRender,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  standalone: true,
  imports: [],
  selector: 'app-header',
  styleUrl: './header.css',
  templateUrl: './header.html',
})
export class Header implements OnInit {
  private document = inject(DOCUMENT);
  private platformId = inject(PLATFORM_ID);
  private readonly storageKey = 'sproutly_theme';
  isMenuOpen = false;

  constructor() {
    afterNextRender(() => {
      const savedTheme = localStorage.getItem(this.storageKey);
      if (savedTheme === 'dark') {
        this.document.documentElement.classList.add('dark-theme');
      }
    });
  }

  ngOnInit(): void {}

  toggleTheme(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const html = this.document.documentElement;
    const isDark = html.classList.toggle('dark-theme');
    localStorage.setItem(this.storageKey, isDark ? 'dark' : 'light');
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }
}