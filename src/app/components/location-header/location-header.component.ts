import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-location-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './location-header.component.html',
  styleUrls: ['./location-header.component.scss']
})
export class LocationHeaderComponent {
  @Input() locationName: string = '';

  settingsService = inject(SettingsService);

  /**
   * Toggle temperature unit
   */
  toggleTemperatureUnit(): void {
    this.settingsService.toggleTemperatureUnit();
  }

  /**
   * Get current temperature unit
   */
  getTemperatureUnit(): string {
    return this.settingsService.isCelsius() ? 'Celsius' : 'Fahrenheit';
  }

  /**
   * Get temperature unit symbol
   */
  getTemperatureSymbol(): string {
    return this.settingsService.getTemperatureSymbol();
  }
}
