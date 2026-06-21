/**
 * Weather Card Component
 * Renders individual weather card for a location
 */

class WeatherCard {
  static create(location, alerts = []) {
    const hasAlert = alerts.some(a => a.location === location.name);
    const locationAlerts = alerts.filter(a => a.location === location.name);

    const card = document.createElement('div');
    card.className = `weather-card${hasAlert ? ' alert' : ''}`;
    card.id = `card-${location.id}`;

    card.innerHTML = `
      <div class="card-header">
        <div>
          <div class="location-name">${location.country} ${location.name}</div>
          <div class="country">${location.coordinates.lat.toFixed(2)}°, ${location.coordinates.lon.toFixed(2)}°</div>
        </div>
        ${hasAlert ? `<span class="alert-badge">⚠️ ALERT</span>` : ''}
      </div>

      <div class="current-temp">
        <span class="temp-value">${Math.round(location.current.temperature)}</span>
        <span class="temp-unit">°C</span>
      </div>

      <div class="condition">
        <span class="condition-icon">${location.current.condition.icon}</span>
        <span>${location.current.condition.text}</span>
      </div>

      <div class="metrics-grid">
        <div class="metric-item">
          <span class="metric-icon">💧</span>
          <div class="metric-info">
            <span class="metric-value">${location.current.humidity}%</span>
            <span class="metric-label">Humidity</span>
          </div>
        </div>
        <div class="metric-item">
          <span class="metric-icon">💨</span>
          <div class="metric-info">
            <span class="metric-value">${location.current.windSpeed} km/h</span>
            <span class="metric-label">Wind</span>
          </div>
        </div>
        <div class="metric-item">
          <span class="metric-icon">🌧️</span>
          <div class="metric-info">
            <span class="metric-value">${location.current.precipitation} mm</span>
            <span class="metric-label">Precip</span>
          </div>
        </div>
        <div class="metric-item">
          <span class="metric-icon">☁️</span>
          <div class="metric-info">
            <span class="metric-value">${location.current.cloudCover}%</span>
            <span class="metric-label">Cloud</span>
          </div>
        </div>
      </div>

      <div class="forecast-row">
        ${location.forecast.slice(0, 5).map(day => `
          <div class="forecast-day">
            <div class="day">${day.day}</div>
            <div class="icon">${day.condition.icon}</div>
            <div class="temps">
              <span class="high">${day.tempMax}°</span>
              <span class="low">${day.tempMin}°</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    return card;
  }

  static updateExisting(location, alerts = []) {
    const existingCard = document.getElementById(`card-${location.id}`);
    if (existingCard) {
      const newCard = this.create(location, alerts);
      existingCard.replaceWith(newCard);
    }
    return existingCard;
  }

  static getAlertClass(alertType) {
    const classes = {
      extremeHeat: 'red',
      freezingCold: 'blue',
      strongWind: 'orange',
      heavyRain: 'purple',
      highHumidity: 'yellow'
    };
    return classes[alertType] || 'red';
  }
}

// Export for use in other modules
window.WeatherCard = WeatherCard;