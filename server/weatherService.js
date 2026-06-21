/**
 * Weather Service
 * Handles Open-Meteo API integration and weather data processing
 */

const fetch = require('node-fetch');

// Default locations (can be extended)
const LOCATIONS = [
  { id: 'jakarta', name: 'Jakarta', lat: -6.2088, lon: 106.8456, country: '🇮🇩' },
  { id: 'singapore', name: 'Singapore', lat: 1.3521, lon: 103.8198, country: '🇸🇬' },
  { id: 'tokyo', name: 'Tokyo', lat: 35.6762, lon: 139.6503, country: '🇯🇵' },
  { id: 'sydney', name: 'Sydney', lat: -33.8688, lon: 151.2093, country: '🇦🇺' },
  { id: 'newyork', name: 'New York', lat: 40.7128, lon: -74.0060, country: '🇺🇸' }
];

// Alert thresholds
const ALERT_THRESHOLDS = {
  extremeHeat: { value: 35, unit: '°C', color: 'red', message: 'Extreme Heat' },
  freezingCold: { value: 5, unit: '°C', color: 'blue', message: 'Freezing Cold' },
  strongWind: { value: 50, unit: 'km/h', color: 'orange', message: 'Strong Wind' },
  heavyRain: { value: 10, unit: 'mm/h', color: 'purple', message: 'Heavy Rain' },
  highHumidity: { value: 90, unit: '%', color: 'yellow', message: 'High Humidity' }
};

class WeatherService {
  constructor() {
    this.baseUrl = 'https://api.open-meteo.com/v1/forecast';
  }

  /**
   * Get weather data for all locations
   */
  async getAllWeatherData() {
    const promises = LOCATIONS.map(loc => this.getWeatherForLocation(loc));
    return Promise.all(promises);
  }

  /**
   * Get weather for single location
   */
  async getWeatherForLocation(location) {
    const params = new URLSearchParams({
      latitude: location.lat,
      longitude: location.lon,
      current: [
        'temperature_2m',
        'relative_humidity_2m',
        'apparent_temperature',
        'precipitation',
        'rain',
        'showers',
        'snowfall',
        'weather_code',
        'cloud_cover',
        'pressure_msl',
        'wind_speed_10m',
        'wind_direction_10m'
      ].join(','),
      hourly: 'temperature_2m,relative_humidity_2m,precipitation_probability,weather_code',
      daily: 'temperature_2m_max,temperature_2m_min,weather_code,precipitation_sum',
      timezone: 'auto',
      forecast_days: 5
    });

    try {
      const response = await fetch(`${this.baseUrl}?${params}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      return this.processWeatherData(location, data);
    } catch (error) {
      console.error(`Error fetching weather for ${location.name}:`, error.message);
      return this.getErrorResponse(location, error.message);
    }
  }

  /**
   * Process raw API data into formatted weather object
   */
  processWeatherData(location, data) {
    const current = data.current;
    const daily = data.daily;

    return {
      id: location.id,
      name: location.name,
      country: location.country,
      coordinates: { lat: location.lat, lon: location.lon },
      current: {
        temperature: Math.round(current.temperature_2m * 10) / 10,
        feelsLike: Math.round(current.apparent_temperature * 10) / 10,
        humidity: current.relative_humidity_2m,
        precipitation: current.precipitation,
        rain: current.rain,
        cloudCover: current.cloud_cover,
        pressure: Math.round(current.pressure_msl),
        windSpeed: Math.round(current.wind_speed_10m * 10) / 10,
        windDirection: current.wind_direction_10m,
        weatherCode: current.weather_code,
        condition: this.getWeatherCondition(current.weather_code)
      },
      forecast: this.processForecast(daily),
      lastUpdated: new Date().toISOString()
    };
  }

  /**
   * Process daily forecast data
   */
  processForecast(daily) {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    return daily.time.map((date, index) => {
      const d = new Date(date);
      return {
        day: days[d.getDay()],
        date: date,
        tempMax: Math.round(daily.temperature_2m_max[index]),
        tempMin: Math.round(daily.temperature_2m_min[index]),
        precipitation: daily.precipitation_sum[index],
        condition: this.getWeatherCondition(daily.weather_code[index])
      };
    });
  }

  /**
   * Convert WMO weather code to human-readable condition
   */
  getWeatherCondition(code) {
    const conditions = {
      0: { text: 'Clear Sky', icon: '☀️' },
      1: { text: 'Mainly Clear', icon: '🌤️' },
      2: { text: 'Partly Cloudy', icon: '⛅' },
      3: { text: 'Overcast', icon: '☁️' },
      45: { text: 'Foggy', icon: '🌫️' },
      48: { text: 'Rime Fog', icon: '🌫️' },
      51: { text: 'Light Drizzle', icon: '🌧️' },
      53: { text: 'Moderate Drizzle', icon: '🌧️' },
      55: { text: 'Dense Drizzle', icon: '🌧️' },
      61: { text: 'Slight Rain', icon: '🌧️' },
      63: { text: 'Moderate Rain', icon: '🌧️' },
      65: { text: 'Heavy Rain', icon: '🌧️' },
      71: { text: 'Slight Snow', icon: '🌨️' },
      73: { text: 'Moderate Snow', icon: '🌨️' },
      75: { text: 'Heavy Snow', icon: '❄️' },
      80: { text: 'Slight Showers', icon: '🌦️' },
      81: { text: 'Moderate Showers', icon: '🌦️' },
      82: { text: 'Violent Showers', icon: '⛈️' },
      95: { text: 'Thunderstorm', icon: '⛈️' },
      96: { text: 'Thunderstorm + Hail', icon: '⛈️' },
      99: { text: 'Thunderstorm + Heavy Hail', icon: '⛈️' }
    };
    return conditions[code] || { text: 'Unknown', icon: '❓' };
  }

  /**
   * Check for weather alerts based on thresholds
   */
  checkAlerts(weatherData) {
    const alerts = [];

    weatherData.forEach(location => {
      const c = location.current;

      if (c.temperature > ALERT_THRESHOLDS.extremeHeat.value) {
        alerts.push({
          location: location.name,
          type: 'extremeHeat',
          message: `${location.name}: ${c.temperature}°C - Extreme Heat!`,
          value: c.temperature,
          ...ALERT_THRESHOLDS.extremeHeat
        });
      }

      if (c.temperature < ALERT_THRESHOLDS.freezingCold.value) {
        alerts.push({
          location: location.name,
          type: 'freezingCold',
          message: `${location.name}: ${c.temperature}°C - Freezing Cold!`,
          value: c.temperature,
          ...ALERT_THRESHOLDS.freezingCold
        });
      }

      if (c.windSpeed > ALERT_THRESHOLDS.strongWind.value) {
        alerts.push({
          location: location.name,
          type: 'strongWind',
          message: `${location.name}: ${c.windSpeed} km/h - Strong Wind!`,
          value: c.windSpeed,
          ...ALERT_THRESHOLDS.strongWind
        });
      }

      if (c.precipitation > ALERT_THRESHOLDS.heavyRain.value) {
        alerts.push({
          location: location.name,
          type: 'heavyRain',
          message: `${location.name}: ${c.precipitation} mm - Heavy Rain!`,
          value: c.precipitation,
          ...ALERT_THRESHOLDS.heavyRain
        });
      }

      if (c.humidity > ALERT_THRESHOLDS.highHumidity.value) {
        alerts.push({
          location: location.name,
          type: 'highHumidity',
          message: `${location.name}: ${c.humidity}% - High Humidity!`,
          value: c.humidity,
          ...ALERT_THRESHOLDS.highHumidity
        });
      }
    });

    return alerts;
  }

  /**
   * Return error response structure
   */
  getErrorResponse(location, error) {
    return {
      id: location.id,
      name: location.name,
      country: location.country,
      error: true,
      message: error
    };
  }
}

module.exports = WeatherService;