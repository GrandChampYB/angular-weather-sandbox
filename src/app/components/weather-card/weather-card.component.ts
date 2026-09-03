import { Component, Input, inject } from '@angular/core';
import { WeatherData } from '../../services/weather.service';
import { CommonModule } from '@angular/common';
import { SettingsService } from '../../services/settings.service';

@Component({
  selector: 'app-weather-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './weather-card.component.html',
  styleUrls: ['./weather-card.component.scss']
})
export class WeatherCardComponent {
  @Input() data!: WeatherData;
  @Input() type: 'hourly' | 'daily' = 'hourly';

  private settingsService = inject(SettingsService);

  /**
   * Get weather icon based on WMO weather code
   */
  getWeatherIcon(code: number): string {
    // WMO Weather interpretation codes
    if (code === 0) return '☀️'; // Clear sky
    if (code <= 3) return '⛅'; // Partly cloudy
    if (code <= 67) return '🌧️'; // Rainy
    if (code <= 77) return '🌨️'; // Snow
    if (code <= 82) return '🌦️'; // Rain showers
    if (code <= 86) return '🌨️'; // Snow showers
    if (code <= 99) return '⛈️'; // Thunderstorm
    
    return '☀️'; // Default to clear
  }

  /**
   * Get weather description based on WMO weather code
   */
  getWeatherDescription(code: number): string {
    if (code === 0) return 'Clear sky';
    if (code <= 3) return 'Partly cloudy';
    if (code <= 67) return 'Rainy';
    if (code <= 77) return 'Snow';
    if (code <= 82) return 'Rain showers';
    if (code <= 86) return 'Snow showers';
    if (code <= 99) return 'Thunderstorm';
    return 'Clear';
  }

  /**
   * Format time based on type (hourly or daily)
   */
  formatTime(timeString: string): string {
    const date = new Date(timeString);
    if (this.type === 'hourly') {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });
    }
  }

  /**
   * Round temperature to nearest integer
   */
  roundTemperature(temp: number): number {
    return Math.round(temp);
  }

  /**
   * Round wind speed to nearest integer
   */
  roundWindSpeed(speed: number): number {
    return Math.round(speed);
  }

  /**
   * Get the temperature unit symbol
   */
  getTemperatureSymbol(): string {
    return this.settingsService.getTemperatureSymbol();
  }
}
