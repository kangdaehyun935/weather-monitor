# Weather Monitor - Project Specification

## 1. Project Overview

**Project Name:** Weather Monitor  
**Type:** Real-time Weather Monitoring Dashboard  
**Core Functionality:** Live weather data visualization with multi-location support and alerts  
**Target Users:** Developers, weather enthusiasts, portfolio展示

---

## 2. Technical Stack

| Layer | Technology |
|-------|------------|
| **Backend** | Node.js + Express.js |
| **Real-time** | WebSocket (ws) |
| **API** | Open-Meteo (free, no API key needed) |
| **Frontend** | Vanilla JS + Chart.js |
| **Styling** | Custom CSS (dark theme) |
| **Deployment** | Docker-ready |

---

## 3. Key Features

### 3.1 Core Features

| Feature | Description |
|---------|-------------|
| **Multi-location** | Monitor 3+ cities simultaneously |
| **Real-time updates** | Data refresh every 5 minutes via WebSocket |
| **Current conditions** | Temperature, humidity, wind, pressure |
| **5-day forecast** | Daily forecast with icons |
| **Weather alerts** | Visual alerts for extreme conditions |
| **Responsive UI** | Works on desktop and mobile |

### 3.2 Weather Metrics

| Metric | Display |
|--------|---------|
| 🌡️ Temperature | Celsius & Fahrenheit |
| 💧 Humidity | Percentage |
| 💨 Wind Speed | km/h |
| 🌧️ Precipitation | mm |
| ☁️ Cloud Cover | Percentage |
| 📊 Pressure | hPa |

### 3.3 Alert Conditions

| Condition | Threshold | Alert Type |
|-----------|-----------|------------|
| High Temp | > 35°C | 🔴 Red |
| Low Temp | < 5°C | 🔵 Blue |
| High Wind | > 50 km/h | 🟠 Orange |
| Heavy Rain | > 10mm/h | 🟣 Purple |
| High Humidity | > 90% | 🟡 Yellow |

---

## 4. Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Open-Meteo    │────▶│   Express.js    │────▶│   Web Browser   │
│   Weather API   │     │   + WebSocket   │     │   Dashboard     │
└─────────────────┘     └─────────────────┘     └─────────────────┘
        │                       │                       │
        │ Polling every         │ Real-time            │ Live updates
        │ 5 minutes             │ broadcast            │ via WS
        └───────────────────────┴───────────────────────┘
```

---

## 5. File Structure

```
weather-monitor/
├── SPEC.md
├── README.md
├── docker-compose.yml
├── server/
│   ├── package.json
│   ├── index.js
│   ├── weatherService.js
│   └── websocketManager.js
└── client/
    ├── index.html
    ├── css/
    │   └── style.css
    └── js/
        ├── app.js
        ├── weatherCard.js
        ├── chartManager.js
        └── websocketClient.js
```

---

## 6. API Integration

**Provider:** Open-Meteo (https://open-meteo.com/)  
**Endpoint:** `https://api.open-meteo.com/v1/forecast`  
**Rate Limit:** 10,000 requests/day (free tier)  
**Authentication:** None required

---

## 7. Performance Targets

| Metric | Target |
|--------|--------|
| Page load | < 2 seconds |
| WebSocket latency | < 100ms |
| Memory usage | < 150MB |
| CPU usage | < 5% idle |

---

## 8. Portfolio Highlights

1. **Real-time data streaming** with WebSocket
2. **Multi-source aggregation** from weather API
3. **Docker containerization** for easy deployment
4. **Responsive dark-themed UI** with modern aesthetics
5. **Alert system** with visual indicators
6. **Zero API key dependency** (uses free public API)

---

## 9. Future Enhancements

- [ ] Add geolocation-based weather
- [ ] Historical data charts
- [ ] Push notifications
- [ ] PWA support for mobile
- [ ] Multiple language support