/**
 * WebSocket Manager
 * Handles WebSocket connections and message broadcasting
 */

const WebSocket = require('ws');

class WebSocketManager {
  constructor(server) {
    this.wss = new WebSocket.Server({ server, path: '/ws' });
    this.clients = new Set();
    
    this.wss.on('connection', (ws) => {
      this.clients.add(ws);
      console.log(`Client connected. Total: ${this.clients.size}`);
      
      // Handle pong for keep-alive
      ws.on('message', (message) => {
        try {
          const data = JSON.parse(message);
          if (data.type === 'ping') {
            ws.send(JSON.stringify({ type: 'pong', timestamp: new Date().toISOString() }));
          }
        } catch (e) {
          // Ignore non-JSON messages
        }
      });

      ws.on('close', () => {
        this.clients.delete(ws);
        console.log(`Client disconnected. Total: ${this.clients.size}`);
      });

      ws.on('error', (error) => {
        console.error('WebSocket error:', error.message);
        this.clients.delete(ws);
      });

      // Send welcome message
      ws.send(JSON.stringify({
        type: 'connected',
        message: 'Connected to Weather Monitor',
        timestamp: new Date().toISOString()
      }));
    });

    // Heartbeat to keep connections alive
    setInterval(() => {
      this.wss.clients.forEach((ws) => {
        if (ws.isAlive === false) {
          this.clients.delete(ws);
          return ws.terminate();
        }
        ws.isAlive = false;
        ws.ping();
      });
    }, 30000);

    this.wss.on('connection', (ws) => {
      ws.isAlive = true;
      ws.on('pong', () => {
        ws.isAlive = true;
      });
    });

    console.log('WebSocket server initialized on /ws path');
  }

  /**
   * Broadcast message to all connected clients
   */
  broadcast(message) {
    const payload = typeof message === 'string' ? message : JSON.stringify(message);
    let sent = 0;

    this.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(payload);
        sent++;
      }
    });

    console.log(`Broadcast sent to ${sent}/${this.clients.size} clients`);
    return sent;
  }

  /**
   * Register connection callback
   */
  onConnection(callback) {
    this.wss.on('connection', callback);
  }

  /**
   * Get connected client count
   */
  getClientCount() {
    return this.clients.size;
  }
}

module.exports = WebSocketManager;