import { Injectable, signal } from '@angular/core';
import axios from 'axios';

export interface WeatherData {
  time: string;
  temperature: number;
  weatherCode: number;
  humidity?: number;
  windSpeed?: number;
  precipitation?: number;
}

export interface WeatherResponse {
  hourly: WeatherData[];
  daily: WeatherData[];
}

export interface Coordinates {
  lat: number;
  lon: number;
  name: string;
}

@Injectable({
  providedIn: 'root'
})
export class WeatherService {
  private readonly baseUrl = 'https://api.open-meteo.com/v1/forecast';
  private readonly geocodingUrl = 'https://nominatim.openstreetmap.org/search';

  // Signals for reactive state management
  weatherData = signal<WeatherResponse | null>(null);
  isLoading = signal<boolean>(false);
  location = signal<string>('');

  constructor() { }

  /**
   * Convert zip code to coordinates using OpenStreetMap Nominatim service
   */
  private async getCoordinatesFromZip(zipCode: string): Promise<Coordinates> {
    try {
      const response = await axios.get(this.geocodingUrl, {
        params: {
          format: 'json',
          q: zipCode,
          countrycodes: 'us',
          limit: 1
        }
      });
      
      const data = response.data;
      
      if (data && data.length > 0) {
        return {
          lat: parseFloat(data[0].lat),
          lon: parseFloat(data[0].lon),
          name: data[0].display_name
        };
      }
      throw new Error('Location not found');
    } catch (error) {
      throw new Error('Failed to get coordinates from zip code');
    }
  }

  /**
   * Fetch weather data from Open-Meteo API
   */
  private async fetchWeatherData(lat: number, lon: number): Promise<WeatherResponse> {
    const params = {
      latitude: lat.toString(),
      longitude: lon.toString(),
      hourly: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m,precipitation',
      daily: 'temperature_2m_max,temperature_2m_min,weather_code,wind_speed_10m_max,precipitation_sum',
      timezone: 'auto',
      forecast_days: '7'
    };

    const response = await axios.get(this.baseUrl, { params });
    const data = response.data;

    // Process hourly data (next 24 hours)
    const hourlyData: WeatherData[] = data.hourly.time
      .slice(0, 24)
      .map((time: string, index: number) => ({
        time,
        temperature: data.hourly.temperature_2m[index],
        weatherCode: data.hourly.weather_code[index],
        humidity: data.hourly.relative_humidity_2m[index],
        windSpeed: data.hourly.wind_speed_10m[index],
        precipitation: data.hourly.precipitation[index]
      }));

    // Process daily data (next 7 days)
    const dailyData: WeatherData[] = data.daily.time.map((time: string, index: number) => ({
      time,
      temperature: (data.daily.temperature_2m_max[index] + data.daily.temperature_2m_min[index]) / 2,
      weatherCode: data.daily.weather_code[index],
      windSpeed: data.daily.wind_speed_10m_max[index],
      precipitation: data.daily.precipitation_sum[index]
    }));

    return { hourly: hourlyData, daily: dailyData };
  }

  /**
   * Public method to fetch weather data for a zip code
   */
  async fetchWeather(zipCode: string): Promise<void> {
    if (!zipCode.trim()) {
      throw new Error('Please enter a valid zip code');
    }

    this.isLoading.set(true);
    
    try {
      const coordinates = await this.getCoordinatesFromZip(zipCode.trim());
      this.location.set(coordinates.name);
      
      const weather = await this.fetchWeatherData(coordinates.lat, coordinates.lon);
      this.weatherData.set(weather);
    } catch (error) {
      console.error('Error fetching weather:', error);
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Reset all weather data
   */
  resetWeather(): void {
    this.weatherData.set(null);
    this.location.set('');
    this.isLoading.set(false);
  }
}
