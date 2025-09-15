import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeatherCardComponent } from '../weather-card/weather-card.component';
import { WeatherData } from '../../services/weather.service';

@Component({
  selector: 'app-weather-panel',
  standalone: true,
  imports: [CommonModule, WeatherCardComponent],
  templateUrl: './weather-panel.component.html',
  styleUrls: ['./weather-panel.component.scss']
})
export class WeatherPanelComponent {
  @Input() title: string = '';
  @Input() data: WeatherData[] = [];
  @Input() type: 'hourly' | 'daily' = 'hourly';
  @Input() isLoading: boolean = false;

  /**
   * Generate loading skeleton items
   */
  get loadingItems(): number[] {
    return Array.from({ length: 5 }, (_, i) => i);
  }
}
