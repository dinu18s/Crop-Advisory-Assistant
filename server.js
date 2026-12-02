require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { initDatabase } = require('./src/config/db');
const { initializeSchema } = require('./src/models/dbSchema');
const { seedData } = require('./src/config/seed');
const { errorHandler } = require('./src/middleware/errorHandler');

const authRoutes = require('./src/routes/authRoutes');
const missionRoutes = require('./src/routes/missionRoutes');
const agentRoutes = require('./src/routes/agentRoutes');
const systemRoutes = require('./src/routes/systemRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS for all frontend clients
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// Request logger
app.use((req, res, next) => {
  if (!req.path.includes('/stream')) {
    console.log(`[HTTP] ${req.method} ${req.path}`);
  }
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'NexusOps AI - Multi-Agent Enterprise Orchestrator',
    gemini_configured: Boolean(process.env.GEMINI_API_KEY),
    timestamp: new Date().toISOString()
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/agents', agentRoutes);
app.use('/api/system', systemRoutes);

// Error handling middleware
app.use(errorHandler);

// Bootstrap backend server
async function startServer() {
  try {
    console.log('[Server] Initializing SQLite database...');
    await initDatabase();
    initializeSchema();
    await seedData();

    app.listen(PORT, () => {
      console.log(`====================================================`);
      console.log(`  NexusOps AI Backend Live on http://localhost:${PORT}`);
      console.log(`  Health Check: http://localhost:${PORT}/health`);
      console.log(`  Gemini API Key: ${process.env.GEMINI_API_KEY ? 'Configured' : 'Autonomous Engine Active'}`);
      console.log(`====================================================`);
    });
  } catch (err) {
    console.error('[Server Error] Failed to start server:', err);
    process.exit(1);
  }
}

startServer();

module.exports = app;
