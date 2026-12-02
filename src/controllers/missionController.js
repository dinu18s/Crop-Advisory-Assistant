const { v4: uuidv4 } = require('uuid');
const { z } = require('zod');
const { queryGet, queryAll, runExec } = require('../config/db');
const { startMission, handleHitlDecision } = require('../agents/orchestrator');
const sseManager = require('../utils/sseManager');

const createMissionSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().optional().default('incident_resolution')
});

const hitlDecisionSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  comment: z.string().optional().default('')
});

// Predefined Enterprise Scenarios for instant 1-click hackathon demo
const enterpriseScenarios = {
  'payment-outage': {
    title: 'Resolve Stripe EMEA Gateway 504 Outage & Auto-Compensate VIPs',
    description: 'Investigate 320 failed recurring subscription renewals on Stripe EMEA partner gateway, analyze connection pool heap dump, correlate with ticket TCK-8092, calculate financial compensation, and execute remediation with Policy Sentinel guardrail approval.',
    category: 'customer_escalation'
  },
  'shipping-sla': {
    title: 'Mitigate Warehouse Supply Chain SLA Breach & Re-Route Logistics',
    description: 'Diagnose delayed warehouse EDI stream for Acme Retail Global (TCK-8095), resolve desynchronized Kafka partition lag, update customer delivery status, and notify logistics stakeholders.',
    category: 'operations'
  },
  'cloud-memory-leak': {
    title: 'Autonomous Mitigation of Netty Buffer Leak on Payment-Gateway-Svc',
    description: 'Detect OutOfMemoryError alert on payment-gateway-svc (INC-4029), inspect JVM direct byte buffers, evaluate zero-downtime rolling restart blast radius, and execute container reload upon SRE authorization.',
    category: 'infrastructure_remediation'
  }
};

async function createMission(req, res, next) {
  try {
    const { title, description, category } = req.body;
    const missionId = `msn_${uuidv4().substring(0, 8)}`;
    const createdBy = req.user ? req.user.id : 'usr_operator';

    runExec(
      `INSERT INTO missions (id, title, description, category, status, created_by) VALUES (?, ?, ?, ?, ?, ?)`,
      [missionId, title, description, category || 'incident_resolution', 'PENDING', createdBy]
    );

    runExec(
      `INSERT INTO audit_logs (id, mission_id, actor, action, details) VALUES (?, ?, ?, ?, ?)`,
      [`aud_${uuidv4().substring(0, 8)}`, missionId, req.user ? req.user.name : 'Operator', 'MISSION_CREATED', `Mission created: ${title}`]
    );

    // Launch autonomous orchestrator asynchronously
    setImmediate(() => {
      startMission(missionId).catch(err => {
        console.error(`[Mission Error] Execution failed for ${missionId}:`, err);
        runExec('UPDATE missions SET status = ?, result_summary = ? WHERE id = ?', ['FAILED', err.message, missionId]);
      });
    });

    res.status(201).json({
      success: true,
      message: 'Mission launched successfully',
      missionId
    });
  } catch (err) {
    next(err);
  }
}

async function launchScenario(req, res, next) {
  try {
    const { scenarioId } = req.params;
    const scenario = enterpriseScenarios[scenarioId];

    if (!scenario) {
      return res.status(404).json({ success: false, message: `Scenario '${scenarioId}' not found.` });
    }

    const missionId = `msn_${uuidv4().substring(0, 8)}`;
    const createdBy = req.user ? req.user.id : 'usr_operator';

    runExec(
      `INSERT INTO missions (id, title, description, category, status, created_by) VALUES (?, ?, ?, ?, ?, ?)`,
      [missionId, scenario.title, scenario.description, scenario.category, 'PENDING', createdBy]
    );

    runExec(
      `INSERT INTO audit_logs (id, mission_id, actor, action, details) VALUES (?, ?, ?, ?, ?)`,
      [`aud_${uuidv4().substring(0, 8)}`, missionId, req.user ? req.user.name : 'Operator', 'SCENARIO_LAUNCHED', `Scenario launched: ${scenario.title}`]
    );

    setImmediate(() => {
      startMission(missionId).catch(err => {
        console.error(`[Scenario Error] Execution failed for ${missionId}:`, err);
        runExec('UPDATE missions SET status = ?, result_summary = ? WHERE id = ?', ['FAILED', err.message, missionId]);
      });
    });

    res.status(201).json({
      success: true,
      message: `Scenario '${scenarioId}' launched successfully`,
      missionId,
      scenario
    });
  } catch (err) {
    next(err);
  }
}

async function getMissions(req, res, next) {
  try {
    const missions = queryAll('SELECT * FROM missions ORDER BY created_at DESC');
    res.json({ success: true, count: missions.length, missions });
  } catch (err) {
    next(err);
  }
}

async function getMissionById(req, res, next) {
  try {
    const { id } = req.params;
    const mission = queryGet('SELECT * FROM missions WHERE id = ?', [id]);
    if (!mission) {
      return res.status(404).json({ success: false, message: 'Mission not found' });
    }

    const tasks = queryAll('SELECT * FROM mission_tasks WHERE mission_id = ? ORDER BY step_order ASC', [id]);
    const auditLogs = queryAll('SELECT * FROM audit_logs WHERE mission_id = ? ORDER BY timestamp DESC', [id]);

    res.json({
      success: true,
      mission,
      tasks,
      auditLogs
    });
  } catch (err) {
    next(err);
  }
}

function streamMission(req, res) {
  const { id } = req.params;

  // Set SSE headers
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    'Connection': 'keep-alive',
    'Access-Control-Allow-Origin': '*'
  });

  res.write(`event: CONNECTED\ndata: ${JSON.stringify({ type: 'CONNECTED', missionId: id, timestamp: new Date().toISOString() })}\n\n`);
  sseManager.addClient(id, res);

  // Keepalive ping every 25s to prevent proxy idle timeouts
  const keepAlive = setInterval(() => {
    try {
      res.write(': keepalive\n\n');
    } catch (e) {
      clearInterval(keepAlive);
    }
  }, 25000);

  res.on('close', () => clearInterval(keepAlive));
}

async function hitlAction(req, res, next) {
  try {
    const { id } = req.params;
    const { decision, comment } = req.body;
    const operatorName = req.user ? req.user.name : 'Human Operator';

    const result = await handleHitlDecision(id, decision, comment, operatorName);
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createMission,
  launchScenario,
  getMissions,
  getMissionById,
  streamMission,
  hitlAction,
  createMissionSchema,
  hitlDecisionSchema,
  enterpriseScenarios
};
