/**
 * Weather Monitor - Main Application
 * Coordinates WebSocket, Charts, and UI updates
 */

// Global instances
let wsClient = null;
let chartManager = null;
let currentWeatherData = [];
let currentAlerts = [];

// DOM Elements
const elements = {
  weatherGrid: document.getElementById('weather-grid'),
  locationCount: document.getElementById('location-count'),
  avgTemp: document.getElementById('avg-temp'),
  avgHumidity: document.getElementById('avg-humidity'),
  lastUpdate: document.getElementById('last-update'),
  alertBanner: document.getElementById('alert-banner'),
  alertMessage: document.getElementById('alert-message')
};

// Initialize application
function init() {
  console.log('Weather Monitor initializing...');

  // Initialize chart
  chartManager = new ChartManager();

  // Initialize WebSocket connection
  wsClient = new WebSocketClient();
  
  wsClient.on('connected', () => {
    console.log('Connected to weather server');
    updateLastUpdate('Connected, waiting for data...');
  });

  wsClient.on('disconnected', () => {
    console.log('Disconnected from weather server');
    updateLastUpdate('Disconnected');
  });

  wsClient.on('weatherUpdate', (data) => {
    handleWeatherUpdate(data);
  });

  wsClient.on('alert', (data) => {
    handleAlerts(data);
  });

  // Connect to WebSocket
  wsClient.connect();

  // Setup keep-alive ping every 30 seconds
  setInterval(() => {
    if (wsClient) wsClient.ping();
  }, 30000);

  console.log('Weather Monitor ready!');
}

// Handle weather data update
function handleWeatherUpdate(data) {
  if (!data || !data.locations) return;

  currentWeatherData = data.locations;
  updateLastUpdate(new Date(data.timestamp));

  // Update summary stats
  updateStats(data.locations);

  // Update weather cards
  renderWeatherCards(data.locations, currentAlerts);

  // Update chart
  if (chartManager) {
    chartManager.update(data.locations);
  }
}

// Handle alerts
function handleAlerts(data) {
  if (!data || !data.alerts) return;

  currentAlerts = data.alerts;

  if (data.alerts.length > 0) {
    showAlert(data.alerts[0]);
  }

  // Update cards with alert state
  if (currentWeatherData.length > 0) {
    renderWeatherCards(currentWeatherData, currentAlerts);
  }
}

// Render weather cards
function renderWeatherCards(locations, alerts) {
  const grid = elements.weatherGrid;
  
  // Clear loading state
  if (grid.querySelector('.loading-state')) {
    grid.innerHTML = '';
  }

  // Update or create cards
  locations.forEach(location => {
    const existingCard = document.getElementById(`card-${location.id}`);
    const newCard = WeatherCard.create(location, alerts);

    if (existingCard) {
      existingCard.replaceWith(newCard);
    } else {
      grid.appendChild(newCard);
    }
  });
}

// Update summary statistics
function updateStats(locations) {
  if (!locations || locations.length === 0) return;

  // Location count
  if (elements.locationCount) {
    elements.locationCount.textContent = locations.length;
  }

  // Calculate averages
  const temps = locations.map(l => l.current.temperature);
  const humidities = locations.map(l => l.current.humidity);

  const avgTemp = temps.reduce((a, b) => a + b, 0) / temps.length;
  const avgHumidity = humidities.reduce((a, b) => a + b, 0) / humidities.length;

  if (elements.avgTemp) {
    elements.avgTemp.textContent = `${Math.round(avgTemp)}°C`;
  }

  if (elements.avgHumidity) {
    elements.avgHumidity.textContent = `${Math.round(avgHumidity)}%`;
  }
}

// Update last update timestamp
function updateLastUpdate(timestamp) {
  if (!elements.lastUpdate) return;

  if (typeof timestamp === 'string') {
    elements.lastUpdate.textContent = timestamp;
  } else if (timestamp instanceof Date) {
    const timeStr = timestamp.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
    elements.lastUpdate.textContent = `Last update: ${timeStr}`;
  }
}

// Show alert banner
function showAlert(alert) {
  if (!elements.alertBanner || !elements.alertMessage) return;

  const alertClass = WeatherCard.getAlertClass(alert.type);
  elements.alertBanner.className = `alert-banner ${alertClass}`;
  elements.alertMessage.textContent = alert.message;
  elements.alertBanner.classList.remove('hidden');

  // Auto-hide after 15 seconds
  setTimeout(() => {
    dismissAlert();
  }, 15000);
}

// Dismiss alert
function dismissAlert() {
  if (elements.alertBanner) {
    elements.alertBanner.classList.add('hidden');
  }
}

// Fetch data via REST API (fallback if WebSocket fails)
async function fetchWeatherData() {
  try {
    const response = await fetch('/api/weather');
    const result = await response.json();
    
    if (result.success) {
      handleWeatherUpdate({
        timestamp: result.timestamp,
        locations: result.data
      });
    }
  } catch (error) {
    console.error('Failed to fetch weather data:', error);
  }
}

// Start app when DOM is ready
document.addEventListener('DOMContentLoaded', init);