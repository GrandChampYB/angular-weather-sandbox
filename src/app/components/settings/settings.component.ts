import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsService, ApiMode } from '../../services/settings.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './settings.component.html',
  styleUrls: ['./settings.component.scss']
})
export class SettingsComponent {
  private settingsService = inject(SettingsService);

  // Expose the signal for template binding
  apiMode = this.settingsService.apiMode;

  /**
   * Toggle between direct and backend API modes
   */
  toggleApiMode(): void {
    this.settingsService.toggleApiMode();
  }

  /**
   * Set API mode to direct
   */
  setDirectMode(): void {
    this.settingsService.setApiMode('direct');
  }

  /**
   * Set API mode to backend
   */
  setBackendMode(): void {
    this.settingsService.setApiMode('backend');
  }

  /**
   * Check if direct mode is active
   */
  isDirectMode(): boolean {
    return this.settingsService.isDirectMode();
  }

  /**
   * Check if backend mode is active
   */
  isBackendMode(): boolean {
    return this.settingsService.isBackendMode();
  }
}
