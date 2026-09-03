import { Injectable, signal } from '@angular/core';

export type ApiMode = 'direct' | 'backend';
export type TemperatureUnit = 'celsius' | 'fahrenheit';

@Injectable({
  providedIn: 'root'
})
export class SettingsService {
  private readonly API_MODE_KEY = 'weather-app-api-mode';
  private readonly TEMP_UNIT_KEY = 'weather-app-temp-unit';
  
  // Signals for reactive state management
  apiMode = signal<ApiMode>('direct');
  temperatureUnit = signal<TemperatureUnit>('celsius');

  constructor() {
    this.loadSettings();
  }

  /**
   * Load settings from localStorage
   */
  private loadSettings(): void {
    // Load API mode
    const savedMode = localStorage.getItem(this.API_MODE_KEY) as ApiMode;
    if (savedMode && (savedMode === 'direct' || savedMode === 'backend')) {
      this.apiMode.set(savedMode);
    } else {
      this.apiMode.set('direct');
    }

    // Load temperature unit
    const savedUnit = localStorage.getItem(this.TEMP_UNIT_KEY) as TemperatureUnit;
    if (savedUnit && (savedUnit === 'celsius' || savedUnit === 'fahrenheit')) {
      this.temperatureUnit.set(savedUnit);
    } else {
      this.temperatureUnit.set('celsius');
    }

    this.saveSettings();
  }

  /**
   * Save settings to localStorage
   */
  private saveSettings(): void {
    localStorage.setItem(this.API_MODE_KEY, this.apiMode());
    localStorage.setItem(this.TEMP_UNIT_KEY, this.temperatureUnit());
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
   * Toggle temperature unit between Celsius and Fahrenheit
   */
  toggleTemperatureUnit(): void {
    const newUnit = this.temperatureUnit() === 'celsius' ? 'fahrenheit' : 'celsius';
    this.temperatureUnit.set(newUnit);
    this.saveSettings();
  }

  /**
   * Set temperature unit explicitly
   */
  setTemperatureUnit(unit: TemperatureUnit): void {
    this.temperatureUnit.set(unit);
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

  /**
   * Check if currently using Celsius
   */
  isCelsius(): boolean {
    return this.temperatureUnit() === 'celsius';
  }

  /**
   * Check if currently using Fahrenheit
   */
  isFahrenheit(): boolean {
    return this.temperatureUnit() === 'fahrenheit';
  }

  /**
   * Convert temperature from Celsius to the current unit
   */
  convertTemperature(celsius: number): number {
    if (this.isFahrenheit()) {
      return Math.round((celsius * 9/5) + 32);
    }
    return Math.round(celsius);
  }

  /**
   * Get the temperature unit symbol
   */
  getTemperatureSymbol(): string {
    return this.isFahrenheit() ? '°F' : '°C';
  }
}
