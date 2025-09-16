import { Injectable, signal } from '@angular/core';

export type ApiMode = 'direct' | 'backend';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private readonly STORAGE_KEY = 'weather-app-api-mode';
  
  // Signal for reactive state management
  apiMode = signal<ApiMode>('direct');

  constructor() {
    this.loadSettings();
  }

  /**
   * Load settings from localStorage
   */
  private loadSettings(): void {
    const savedMode = localStorage.getItem(this.STORAGE_KEY) as ApiMode;
    if (savedMode && (savedMode === 'direct' || savedMode === 'backend')) {
      this.apiMode.set(savedMode);
    } else {
      // Default to direct mode
      this.apiMode.set('direct');
      this.saveSettings();
    }
  }

  /**
   * Save settings to localStorage
   */
  private saveSettings(): void {
    localStorage.setItem(this.STORAGE_KEY, this.apiMode());
  }

  /**
   * Toggle between direct and backend API modes
   */
  toggleApiMode(): void {
    const newMode = this.apiMode() === 'direct' ? 'backend' : 'direct';
    this.apiMode.set(newMode);
    this.saveSettings();
  }

  /**
   * Set API mode explicitly
   */
  setApiMode(mode: ApiMode): void {
    this.apiMode.set(mode);
    this.saveSettings();
  }

  /**
   * Check if currently using direct API mode
   */
  isDirectMode(): boolean {
    return this.apiMode() === 'direct';
  }

  /**
   * Check if currently using backend API mode
   */
  isBackendMode(): boolean {
    return this.apiMode() === 'backend';
  }
}
