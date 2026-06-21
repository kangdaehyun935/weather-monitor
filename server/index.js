/**
 * Weather Monitor - Server
 * Express + WebSocket server for real-time weather data
 */

const express = require('express');
const http = require('http');
const path = require('path');
const WeatherService = require('./weatherService');
const WebSocketManager = require('./websocketManager');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3000;

// Initialize services
const weatherService = new WeatherService();
const wsManager = new WebSocketManager(server);

// Middleware
app.use(express.static(path.join(__dirname, '../client')));

// API Routes
app.get('/api/weather', async (req, res) => {
  try {
    const weatherData = await weatherService.getAllWeatherData();
    res.json({
      success: true,
      timestamp: new Date().toISOString(),
      data: weatherData
    });
  } catch (error) {
    console.error('Weather API error:', error.message);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString()
  });
});

// WebSocket endpoint
wsManager.onConnection((ws) => {
  console.log('Client connected via WebSocket');
  
  // Send initial data
  weatherService.getAllWeatherData()
    .then(data => {
      ws.send(JSON.stringify({
        type: 'weather_update',
        timestamp: new Date().toISOString(),
        locations: data
      }));
    })
    .catch(err => console.error('Initial data send error:', err));
});

// Start weather updates broadcast
const REFRESH_INTERVAL = parseInt(process.env.REFRESH_INTERVAL) || 300000; // 5 minutes

setInterval(async () => {
  try {
    const weatherData = await weatherService.getAllWeatherData();
    wsManager.broadcast(JSON.stringify({
      type: 'weather_update',
      timestamp: new Date().toISOString(),
      locations: weatherData
    }));
    
    // Check for alerts
    const alerts = weatherService.checkAlerts(weatherData);
    if (alerts.length > 0) {
      wsManager.broadcast(JSON.stringify({
        type: 'alert',
        timestamp: new Date().toISOString(),
        alerts: alerts
      }));
    }
    
    console.log(`[${new Date().toISOString()}] Weather data broadcasted`);
  } catch (error) {
    console.error('Broadcast error:', error.message);
  }
}, REFRESH_INTERVAL);

// Initial broadcast after 5 seconds
setTimeout(async () => {
  try {
    const weatherData = await weatherService.getAllWeatherData();
    wsManager.broadcast(JSON.stringify({
      type: 'weather_update',
      timestamp: new Date().toISOString(),
      locations: weatherData
    }));
    console.log('Initial weather data sent');
  } catch (error) {
    console.error('Initial broadcast error:', error.message);
  }
}, 5000);

// Start server
server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════╗
║           🌤️  Weather Monitor Server Started             ║
╠═══════════════════════════════════════════════════════════╣
║  Server:    http://localhost:${PORT}                         ║
║  WebSocket: ws://localhost:${PORT}/ws                       ║
║  Refresh:   every ${REFRESH_INTERVAL / 1000} seconds                              ║
╚═══════════════════════════════════════════════════════════╝
  `);
});