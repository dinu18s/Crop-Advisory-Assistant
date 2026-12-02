// Server-Sent Events (SSE) Manager for real-time live streaming of Agent activity
class SSEManager {
  constructor() {
    this.clients = new Map(); // missionId -> Set of response objects
    this.history = new Map(); // missionId -> Array of serialized SSE payloads
    this.maxHistoryPerMission = 100;
  }

  addClient(missionId, res) {
    if (!this.clients.has(missionId)) {
      this.clients.set(missionId, new Set());
    }
    this.clients.get(missionId).add(res);

    // Replay any buffered events that occurred before the client connected
    const pastEvents = this.history.get(missionId);
    if (pastEvents && pastEvents.length > 0) {
      for (const payload of pastEvents) {
        try {
          res.write(payload);
        } catch (err) {
          console.warn(`[SSE] Failed to replay event for mission ${missionId}:`, err.message);
        }
      }
    }

    // Remove client on connection close
    res.on('close', () => {
      if (this.clients.has(missionId)) {
        this.clients.get(missionId).delete(res);
        if (this.clients.get(missionId).size === 0) {
          this.clients.delete(missionId);
        }
      }
    });
  }

  broadcast(missionId, eventType, data) {
    const payload = `event: ${eventType}\ndata: ${JSON.stringify(data)}\n\n`;

    // Buffer event so late-connecting SSE clients don't miss initial steps
    if (!this.history.has(missionId)) {
      this.history.set(missionId, []);
    }
    const events = this.history.get(missionId);
    events.push(payload);
    if (events.length > this.maxHistoryPerMission) {
      events.shift();
    }

    if (!this.clients.has(missionId)) return;

    for (const client of this.clients.get(missionId)) {
      try {
        client.write(payload);
      } catch (err) {
        console.warn(`[SSE] Failed to write to client for mission ${missionId}:`, err.message);
      }
    }
  }
}

const sseManager = new SSEManager();
module.exports = sseManager;
