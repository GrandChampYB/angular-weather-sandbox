import { Injectable, signal, inject } from '@angular/core';
import axios from 'axios';
import { SettingsService } from './settings.service';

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
  private readonly directBaseUrl = 'https://api.open-meteo.com/v1/forecast';
  private readonly directGeocodingUrl = 'https://nominatim.openstreetmap.org/search';
  private readonly backendBaseUrl = 'http://localhost:8081/api';
  
  private settingsService = inject(SettingsService);

  // Signals for reactive state management
  weatherData = signal<WeatherResponse | null>(null);
  isLoading = signal<boolean>(false);
  location = signal<string>('');

  constructor() { }

  /**
   * Convert zip code to coordinates using direct API or backend
   */
  private async getCoordinatesFromZip(zipCode: string): Promise<Coordinates> {
    if (this.settingsService.isDirectMode()) {
      return this.getCoordinatesDirect(zipCode);
    } else {
      return this.getCoordinatesBackend(zipCode);
    }
  }

  /**
   * Get coordinates using direct OpenStreetMap Nominatim service
   */
  private async getCoordinatesDirect(zipCode: string): Promise<Coordinates> {
    try {
      const response = await axios.get(this.directGeocodingUrl, {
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
   * Get coordinates using Java backend
   */
  private async getCoordinatesBackend(zipCode: string): Promise<Coordinates> {
    try {
      const response = await axios.get(`${this.backendBaseUrl}/weather/geocode/${zipCode}`);
      const data = response.data;
      
      return {
        lat: data.lat,
        lon: data.lon,
        name: data.locationName || `${zipCode}`
      };
    } catch (error) {
      throw new Error('Failed to get coordinates from backend');
    }
  }

  /**
   * Fetch weather data using direct API or backend
   */
  private async fetchWeatherData(lat: number, lon: number): Promise<WeatherResponse> {
    if (this.settingsService.isDirectMode()) {
      return this.fetchWeatherDataDirect(lat, lon);
    } else {
      return this.fetchWeatherDataBackend(lat, lon);
    }
  }

  /**
   * Fetch weather data from direct Open-Meteo API
   */
  private async fetchWeatherDataDirect(lat: number, lon: number): Promise<WeatherResponse> {
    const params = {
      latitude: lat.toString(),
      longitude: lon.toString(),
      hourly: 'temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m,precipitation',
      daily: 'temperature_2m_max,temperature_2m_min,weather_code,wind_speed_10m_max,precipitation_sum',
      timezone: 'auto',
      forecast_days: '7'
    };

    const response = await axios.get(this.directBaseUrl, { params });
    const data = response.data;

    // Process hourly data (next 24 hours)
    const hourlyData: WeatherData[] = data.hourly.time
      .slice(0, 24)
      .map((time: string, index: number) => ({
        time,
        temperature: this.settingsService.convertTemperature(data.hourly.temperature_2m[index]),
        weatherCode: data.hourly.weather_code[index],
        humidity: data.hourly.relative_humidity_2m[index],
        windSpeed: data.hourly.wind_speed_10m[index],
        precipitation: data.hourly.precipitation[index]
      }));

    // Process daily data (next 7 days)
    const dailyData: WeatherData[] = data.daily.time.map((time: string, index: number) => ({
      time,
      temperature: this.settingsService.convertTemperature((data.daily.temperature_2m_max[index] + data.daily.temperature_2m_min[index]) / 2),
      weatherCode: data.daily.weather_code[index],
      windSpeed: data.daily.wind_speed_10m_max[index],
      precipitation: data.daily.precipitation_sum[index]
    }));

    return { hourly: hourlyData, daily: dailyData };
  }

  /**
   * Fetch weather data from Java backend
   */
  private async fetchWeatherDataBackend(lat: number, lon: number): Promise<WeatherResponse> {
    try {
      const response = await axios.get(`${this.backendBaseUrl}/weather/coordinates`, {
        params: {
          latitude: lat,
          longitude: lon
        }
      });
      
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
    } catch (error) {
      throw new Error('Failed to fetch weather data from backend');
    }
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
      if (this.settingsService.isBackendMode()) {
        // Use backend's combined endpoint for zip code to weather data
        await this.fetchWeatherByZipBackend(zipCode.trim());
      } else {
        // Use direct API approach
        const coordinates = await this.getCoordinatesFromZip(zipCode.trim());
        this.location.set(coordinates.name);
        
        const weather = await this.fetchWeatherData(coordinates.lat, coordinates.lon);
        this.weatherData.set(weather);
      }
    } catch (error) {
      console.error('Error fetching weather:', error);
      throw error;
    } finally {
      this.isLoading.set(false);
    }
  }

  /**
   * Fetch weather data by zip code using backend (single API call)
   */
  private async fetchWeatherByZipBackend(zipCode: string): Promise<void> {
    try {
      const url = `${this.backendBaseUrl}/weather/zip/${zipCode}`;
      console.log('Angular: Calling backend URL:', url);
      const response = await axios.get(url);
      console.log('Angular: Backend response:', response.data);
      const data = response.data;
      
      // Set location from the response or use zip code as fallback
      this.location.set(`${zipCode}`);
      
      // Process hourly data (next 24 hours) - Backend returns raw Open-Meteo format
      const hourlyData: WeatherData[] = data.hourly.time
        .slice(0, 24)
        .map((time: string, index: number) => ({
          time,
          temperature: this.settingsService.convertTemperature(data.hourly.temperature_2m[index]),
          weatherCode: data.hourly.weather_code[index],
          humidity: data.hourly.relative_humidity_2m[index],
          windSpeed: data.hourly.wind_speed_10m[index],
          precipitation: data.hourly.precipitation[index]
        }));

      // Process daily data (next 7 days) - Backend returns raw Open-Meteo format
      const dailyData: WeatherData[] = data.daily.time.map((time: string, index: number) => ({
        time,
        temperature: this.settingsService.convertTemperature((data.daily.temperature_2m_max[index] + data.daily.temperature_2m_min[index]) / 2),
        weatherCode: data.daily.weather_code[index],
        windSpeed: 0, // Daily doesn't include wind speed in Open-Meteo
        precipitation: data.daily.precipitation_sum[index]
      }));

      this.weatherData.set({ hourly: hourlyData, daily: dailyData });
    } catch (error) {
      console.error('Angular: Backend error:', error);
      throw new Error('Failed to fetch weather data from backend');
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
