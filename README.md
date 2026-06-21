# 🌤️ Weather Monitor Dashboard

> Real-time weather monitoring dashboard with multi-location support and visual alerts.

![Weather Monitor](https://img.shields.io/badge/Status-Active-brightgreen) ![Node.js](https://img.shields.io/badge/Node.js-18+-green) ![License](https://img.shields.io/badge/License-MIT-blue)

---

## 🎯 Overview

Weather Monitor is a real-time dashboard for monitoring weather conditions across multiple cities simultaneously. Built with **Node.js**, **WebSocket**, and **Chart.js** for interactive data visualization.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| 📍 **Multi-Location** | Monitor up to 5 cities at once |
| ⚡ **Real-Time Updates** | Auto-refresh every 5 minutes via WebSocket |
| 🌡️ **Comprehensive Metrics** | Temperature, humidity, wind, pressure, precipitation |
| 🔔 **Smart Alerts** | Visual alerts for extreme weather conditions |
| 📊 **Data Visualization** | Interactive charts with Chart.js |
| 📱 **Responsive Design** | Desktop & mobile friendly |
| 🐳 **Docker Ready** | Single command deployment |

---

## 🌏 Monitored Locations

| City | Country | Coordinates |
|------|---------|-------------|
| 🇮🇩 Jakarta | Indonesia | 6.21°S, 106.85°E |
| 🇸🇬 Singapore | Singapore | 1.35°N, 103.82°E |
| 🇯🇵 Tokyo | Japan | 35.68°N, 139.65°E |
| 🇦🇺 Sydney | Australia | 33.87°S, 151.21°E |
| 🇺🇸 New York | United States | 40.71°N, 74.01°W |

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm or Docker (optional)

### Local Installation

```bash
# Navigate to project
cd weather-monitor

# Install server dependencies
cd server && npm install

# Start server
npm start

# Open browser
open http://localhost:3000
```

### Docker Deployment

```bash
# Build and run
docker-compose up -d

# Open browser
open http://localhost:8080
```

---

## 📁 Project Structure

```
weather-monitor/
├── SPEC.md                    # Project specification
├── README.md                  # This file
├── docker-compose.yml         # Docker configuration
├── server/
│   ├── package.json
│   ├── index.js               # Express server entry
│   ├── weatherService.js      # Open-Meteo API integration
│   ├── websocketManager.js    # WebSocket handler
│   └── Dockerfile
└── client/
    ├── index.html             # Main HTML
    ├── css/
    │   └── style.css          # Dark theme styling
    └── js/
        ├── app.js             # Main app logic
        ├── weatherCard.js     # Weather card component
        ├── chartManager.js    # Chart.js integration
        └── websocketClient.js # WebSocket client
```

---

## 🌡️ Weather Metrics

| Metric | Icon | Range | Unit |
|--------|------|-------|------|
| Temperature | 🌡️ | -40 to 50 | °C / °F |
| Humidity | 💧 | 0 to 100 | % |
| Wind Speed | 💨 | 0 to 200 | km/h |
| Precipitation | 🌧️ | 0 to 100 | mm |
| Cloud Cover | ☁️ | 0 to 100 | % |
| Pressure | 📊 | 900 to 1100 | hPa |

---

## 🔔 Alert System

Alerts are triggered based on the following thresholds:

| Condition | Threshold | Color |
|-----------|-----------|-------|
| Extreme Heat | > 35°C | 🔴 Red |
| Freezing Cold | < 5°C | 🔵 Blue |
| Strong Wind | > 50 km/h | 🟠 Orange |
| Heavy Rain | > 10 mm/h | 🟣 Purple |
| High Humidity | > 90% | 🟡 Yellow |

---

## 📡 API Reference

### Weather Data Source

**Provider:** [Open-Meteo](https://open-meteo.com/)  
**Endpoint:** `GET https://api.open-meteo.com/v1/forecast`  
**Rate Limit:** 10,000 requests/day (free tier)  
**Authentication:** None required ✅

### Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| `latitude` | float | Location latitude |
| `longitude` | float | Location longitude |
| `current` | string | Current weather variables |
| `hourly` | string | Hourly forecast (24h) |
| `daily` | string | Daily forecast (5 days) |
| `timezone` | string | Timezone (auto: IP-based) |

### Example Response

```json
{
  "latitude": -6.2088,
  "longitude": 106.8456,
  "current": {
    "temperature_2m": 28.5,
    "relative_humidity_2m": 75,
    "wind_speed_10m": 15.2,
    "precipitation": 0.5
  },
  "daily": {
    "temperature_2m_max": [30, 31, 29],
    "temperature_2m_min": [24, 25, 23]
  }
}
```

---

## 🔌 WebSocket Protocol

### Connection

```javascript
// Client connects to:
ws://localhost:3000/ws
```

### Message Types

| Type | Direction | Payload |
|------|-----------|---------|
| `weather_update` | Server → Client | Weather data for all locations |
| `alert` | Server → Client | Alert notification |
| `ping` | Client → Server | Keep-alive ping |
| `pong` | Server → Client | Keep-alive response |

### Example Message

```json
{
  "type": "weather_update",
  "timestamp": "2024-01-15T10:30:00Z",
  "locations": [
    {
      "id": "jakarta",
      "name": "Jakarta",
      "current": {
        "temperature": 30,
        "humidity": 80,
        "windSpeed": 12,
        "conditions": "partly-cloudy"
      }
    }
  ]
}
```

---

## 🎨 UI Components

### Weather Card

Displays single location weather data:
- Location name + country flag emoji
- Current temperature (large display)
- Weather condition icon
- Secondary metrics (humidity, wind, etc.)
- 5-day forecast row
- Alert badge if conditions are extreme

### Dashboard Grid

Responsive grid layout:
- **Desktop (>1200px):** 3 columns
- **Tablet (768-1200px):** 2 columns
- **Mobile (<768px):** 1 column

### Alert Banner

Top banner showing active alerts:
- Slide-in animation
- Color-coded by severity
- Dismissable
- Auto-hide after 15 seconds

---

## 🐳 Docker Configuration

### docker-compose.yml

```yaml
version: '3.8'
services:
  weather-server:
    build: ./server
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - PORT=3000
      - REFRESH_INTERVAL=300000  # 5 minutes
    restart: unless-stopped

  weather-client:
    image: nginx:alpine
    ports:
      - "8080:80"
    volumes:
      - ./client:/usr/share/nginx/html:ro
    depends_on:
      - weather-server
```

---

## 🧪 Development

### Run in Development Mode

```bash
# Terminal 1: Start server with hot-reload
cd server && npm run dev

# Terminal 2: Open client (or just open index.html)
open ../client/index.html
```

### API Testing

```bash
# Test Open-Meteo directly
curl "https://api.open-meteo.com/v1/forecast?latitude=-6.2088&longitude=106.8456&current=temperature_2m,relative_humidity_2m,wind_speed_10m&timezone=auto"
```

---

## 📊 Portfolio Highlights

### Technical Skills Demonstrated

| Skill | Implementation |
|-------|----------------|
| **Node.js/Express** | REST API + WebSocket server |
| **WebSocket** | Real-time bi-directional communication |
| **API Integration** | Open-Meteo weather API |
| **Chart.js** | Interactive weather charts |
| **Responsive CSS** | Grid/Flexbox layout |
| **Docker** | Containerization |
| **Async/Await** | Non-blocking API calls |
| **Error Handling** | Graceful degradation |

### Architecture Decisions

1. **Server-sent updates** via WebSocket (not polling)
2. **Free public API** - no API key needed
3. **Docker multi-stage** build optional
4. **Vanilla JS frontend** - no framework overhead
5. **Modular component** structure

---

## 📝 TODO

- [ ] Add geolocation auto-detect
- [ ] Historical data charts
- [ ] Push notification support
- [ ] PWA implementation
- [ ] Multiple language (i18n)
- [ ] Dark/Light theme toggle
- [ ] Unit tests

---

## 📜 License

MIT License - feel free to use for portfolio!

---

## 🙏 Credits

- [Open-Meteo](https://open-meteo.com/) - Free Weather API
- [Chart.js](https://www.chartjs.org/) - Charts library