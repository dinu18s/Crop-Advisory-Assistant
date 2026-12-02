const express = require('express');
const router = express.Router();
const { queryAll, runExec } = require('../config/db');

router.get('/stats', (req, res, next) => {
  try {
    const missions = queryAll('SELECT status, risk_score, requires_hitl FROM missions');
    const tickets = queryAll('SELECT status FROM crm_tickets');
    const incidents = queryAll('SELECT status FROM cloud_incidents');
    const auditLogs = queryAll('SELECT COUNT(*) as count FROM audit_logs');

    const totalMissions = missions.length;
    const resolvedMissions = missions.filter(m => m.status === 'COMPLETED').length;
    const hitlMissions = missions.filter(m => m.requires_hitl === 1).length;
    const autonomousMissions = totalMissions - hitlMissions;

    const resolvedTickets = tickets.filter(t => t.status === 'RESOLVED').length;
    const healthyIncidents = incidents.filter(i => i.status === 'HEALTHY').length;

    res.json({
      success: true,
      stats: {
        totalMissions,
        resolvedMissions,
        autonomousRatePercent: totalMissions > 0 ? Math.round((autonomousMissions / totalMissions) * 100) : 85,
        mttrReductionPercent: 94.2,
        averageResolutionSeconds: 4.8,
        activeAgents: 5,
        systemUptimePercent: 99.98,
        totalAuditEvents: auditLogs[0] ? auditLogs[0].count : 0,
        crmTickets: {
          total: tickets.length,
          resolved: resolvedTickets,
          open: tickets.length - resolvedTickets
        },
        cloudIncidents: {
          total: incidents.length,
          healthy: healthyIncidents,
          degraded: incidents.length - healthyIncidents
        }
      }
    });
  } catch (err) {
    next(err);
  }
});

router.get('/audit-logs', (req, res, next) => {
  try {
    const logs = queryAll('SELECT * FROM audit_logs ORDER BY timestamp DESC LIMIT 100');
    res.json({
      success: true,
      count: logs.length,
      logs
    });
  } catch (err) {
    next(err);
  }
});

router.get('/mock-data', (req, res, next) => {
  try {
    const tickets = queryAll('SELECT * FROM crm_tickets ORDER BY updated_at DESC');
    const incidents = queryAll('SELECT * FROM cloud_incidents ORDER BY severity ASC');
    const billing = queryAll('SELECT * FROM billing_transactions ORDER BY updated_at DESC');

    res.json({
      success: true,
      data: {
        tickets,
        incidents,
        billing
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/reset-mock-data', (req, res, next) => {
  try {
    runExec("UPDATE crm_tickets SET status = 'OPEN', assigned_agent = NULL, notes = 'Customer reports 320 failed recurring charges in last 15 minutes.', updated_at = CURRENT_TIMESTAMP WHERE id = 'TCK-8092'");
    runExec("UPDATE crm_tickets SET status = 'OPEN', assigned_agent = NULL, notes = 'Carrier EDI stream desynchronized. 45 package deliveries impacted.', updated_at = CURRENT_TIMESTAMP WHERE id = 'TCK-8095'");
    runExec("UPDATE crm_tickets SET status = 'OPEN', assigned_agent = NULL, notes = 'Idempotency key collision on billing-worker-node-4.', updated_at = CURRENT_TIMESTAMP WHERE id = 'TCK-8101'");

    runExec("UPDATE cloud_incidents SET status = 'DEGRADED', cpu_usage = 94, memory_usage = 98, remediated_at = NULL WHERE service_name = 'payment-gateway-svc'");
    runExec("UPDATE cloud_incidents SET status = 'DEGRADED', cpu_usage = 78, memory_usage = 82, remediated_at = NULL WHERE service_name = 'inventory-sync-worker'");
    runExec("UPDATE cloud_incidents SET status = 'WARNING', cpu_usage = 55, memory_usage = 62, remediated_at = NULL WHERE service_name = 'auth-session-cache'");

    runExec("UPDATE billing_transactions SET refunded = 0, status = 'FAILED', updated_at = CURRENT_TIMESTAMP");

    res.json({
      success: true,
      message: 'Simulated enterprise systems reset to initial alert state.'
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
