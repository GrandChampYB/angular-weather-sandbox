import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WeatherPanelComponent } from '../../components/weather-panel/weather-panel.component';
import { SettingsComponent } from '../../components/settings/settings.component';
import { LocationHeaderComponent } from '../../components/location-header/location-header.component';
import { WeatherService, WeatherResponse } from '../../services/weather.service';

@Component({
  selector: 'app-weather',
  standalone: true,
  imports: [CommonModule, FormsModule, WeatherPanelComponent, SettingsComponent, LocationHeaderComponent],
  templateUrl: './weather.component.html',
  styleUrls: ['./weather.component.scss']
})
export class WeatherComponent {
  zipCode = signal<string>('');
  errorMessage = signal<string>('');
  successMessage = signal<string>('');

  constructor(public weatherService: WeatherService) {}

  /**
   * Handle form submission
   */
  async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    
    const zip = this.zipCode().trim();
    if (!zip) {
      this.setError('Please enter a valid zip code');
      return;
    }

    // Validate zip code format (5 digits)
    if (!/^\d{5}$/.test(zip)) {
      this.setError('Please enter a valid 5-digit zip code');
      return;
    }

    this.clearMessages();

    try {
      await this.weatherService.fetchWeather(zip);
      this.setSuccess(`Weather data loaded for ${this.weatherService.location()}`);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : 'Failed to fetch weather data';
      this.setError(errorMsg);
    }
  }

  /**
   * Handle input changes
   */
  onZipCodeChange(event: Event): void {
    const target = event.target as HTMLInputElement;
    let value = target.value;
    
    // Only allow digits and limit to 5 characters
    value = value.replace(/\D/g, '').slice(0, 5);
    this.zipCode.set(value);
  }

  /**
   * Set error message
   */
  private setError(message: string): void {
    this.errorMessage.set(message);
    this.successMessage.set('');
  }

  /**
   * Set success message
   */
  private setSuccess(message: string): void {
    this.successMessage.set(message);
    this.errorMessage.set('');
  }

  /**
   * Clear all messages
   */
  private clearMessages(): void {
    this.errorMessage.set('');
    this.successMessage.set('');
  }

  /**
   * Check if weather data exists
   */
  get hasWeatherData(): boolean {
    return this.weatherService.weatherData() !== null;
  }

  /**
   * Check if currently loading
   */
  get isLoading(): boolean {
    return this.weatherService.isLoading();
  }

  /**
   * Get current location name
   */
  get location(): string {
    return this.weatherService.location();
  }

  /**
   * Get weather data
   */
  get weatherData(): WeatherResponse | null {
    return this.weatherService.weatherData();
  }
}
