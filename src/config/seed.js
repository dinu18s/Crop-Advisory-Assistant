const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const { initDatabase, queryAll, runExec, execBatch } = require('./db');
const { initializeSchema } = require('../models/dbSchema');

async function seedData() {
  await initDatabase();
  initializeSchema();

  console.log('[Seed] Checking existing seed data...');
  const users = queryAll('SELECT id FROM users LIMIT 1');

  if (users.length > 0) {
    console.log('[Seed] Database already seeded. Skipping initial user insert.');
    return;
  }

  console.log('[Seed] Seeding initial users...');
  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync('password123', salt);

  const adminId = 'usr_admin_001';
  const operatorId = 'usr_operator_002';

  runExec(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
    [adminId, 'Sarah Chen (Lead Ops)', 'admin@nexusops.ai', passwordHash, 'admin']
  );

  runExec(
    `INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)`,
    [operatorId, 'Alex Rivera (SRE)', 'operator@nexusops.ai', passwordHash, 'operator']
  );

  console.log('[Seed] Seeding simulated enterprise systems...');

  // Seed CRM tickets
  const tickets = [
    {
      id: 'TCK-8092',
      customer_name: 'Stripe Enterprises EMEA',
      customer_email: 'billing-ops@stripe-partner.eu',
      tier: 'ENTERPRISE_VIP',
      issue_title: 'API Gateway 504 Timeout during high-frequency subscription renewal',
      status: 'OPEN',
      priority: 'CRITICAL',
      assigned_agent: null,
      notes: 'Customer reports 320 failed recurring charges in last 15 minutes.'
    },
    {
      id: 'TCK-8095',
      customer_name: 'Acme Retail Global',
      customer_email: 'logistics@acmeretail.com',
      tier: 'PLATINUM',
      issue_title: 'Delayed warehouse shipping event notification causing SLA breach',
      status: 'OPEN',
      priority: 'HIGH',
      assigned_agent: null,
      notes: 'Carrier EDI stream desynchronized. 45 package deliveries impacted.'
    },
    {
      id: 'TCK-8101',
      customer_name: 'FinTech Velocity Inc',
      customer_email: 'support@fintechvelocity.io',
      tier: 'ENTERPRISE_VIP',
      issue_title: 'Double billing chargeback alert after webhook retry loop',
      status: 'OPEN',
      priority: 'CRITICAL',
      assigned_agent: null,
      notes: 'Idempotency key collision on billing-worker-node-4.'
    }
  ];

  for (const t of tickets) {
    runExec(
      `INSERT INTO crm_tickets (id, customer_name, customer_email, tier, issue_title, status, priority, assigned_agent, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [t.id, t.customer_name, t.customer_email, t.tier, t.issue_title, t.status, t.priority, t.assigned_agent, t.notes]
    );
  }

  // Seed Cloud incidents
  const incidents = [
    {
      id: 'INC-4029',
      service_name: 'payment-gateway-svc',
      severity: 'CRITICAL',
      error_log: 'OutOfMemoryError: Java heap space at io.netty.buffer.PooledByteBufAllocator. Connection pool saturated (98.4% capacity).',
      cpu_usage: 94,
      memory_usage: 98,
      status: 'DEGRADED'
    },
    {
      id: 'INC-4031',
      service_name: 'inventory-sync-worker',
      severity: 'HIGH',
      error_log: 'KafkaConsumerThread DEADLOCK on partition 3. Lag exceeded 14,200 messages.',
      cpu_usage: 78,
      memory_usage: 82,
      status: 'DEGRADED'
    },
    {
      id: 'INC-4040',
      service_name: 'auth-session-cache',
      severity: 'MEDIUM',
      error_log: 'Redis cluster failover latency spike > 450ms. Replica 2 desynced.',
      cpu_usage: 55,
      memory_usage: 62,
      status: 'WARNING'
    }
  ];

  for (const inc of incidents) {
    runExec(
      `INSERT INTO cloud_incidents (id, service_name, severity, error_log, cpu_usage, memory_usage, status)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [inc.id, inc.service_name, inc.severity, inc.error_log, inc.cpu_usage, inc.memory_usage, inc.status]
    );
  }

  // Seed Billing transactions
  const transactions = [
    {
      id: 'TXN-9011',
      customer_email: 'billing-ops@stripe-partner.eu',
      amount: 1250.00,
      currency: 'USD',
      status: 'FAILED',
      failure_reason: 'Gateway timeout 504 on payment-gateway-svc'
    },
    {
      id: 'TXN-9012',
      customer_email: 'support@fintechvelocity.io',
      amount: 340.00,
      currency: 'USD',
      status: 'FAILED',
      failure_reason: 'Duplicate idempotency key collision retry'
    },
    {
      id: 'TXN-9018',
      customer_email: 'logistics@acmeretail.com',
      amount: 89.50,
      currency: 'USD',
      status: 'FAILED',
      failure_reason: 'Card processor circuit breaker trip'
    }
  ];

  for (const txn of transactions) {
    runExec(
      `INSERT INTO billing_transactions (id, customer_email, amount, currency, status, failure_reason)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [txn.id, txn.customer_email, txn.amount, txn.currency, txn.status, txn.failure_reason]
    );
  }

  // Seed historical resolved mission
  const sampleMissionId = 'msn_demo_resolved_001';
  runExec(
    `INSERT INTO missions (id, title, description, category, status, risk_score, requires_hitl, hitl_status, created_by, result_summary)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      sampleMissionId,
      'Auto-Remediate Redis Cluster Failover Latency Spike',
      'Diagnose replica desynchronization on auth-session-cache and rebalance shard cluster.',
      'incident_resolution',
      'COMPLETED',
      25,
      0,
      'NONE',
      adminId,
      'Successfully diagnosed replica node 2 lag, flushed stale key ring buffer, and triggered graceful re-sync. Latency dropped from 450ms to 4.2ms.'
    ]
  );

  const sampleTasks = [
    {
      id: 'tsk_001',
      mission_id: sampleMissionId,
      step_order: 1,
      agent_name: 'Nexus Orchestrator',
      title: 'Decompose incident signals & construct execution DAG',
      status: 'COMPLETED',
      input_payload: JSON.stringify({ incident_id: 'INC-4040', target_service: 'auth-session-cache' }),
      output_payload: JSON.stringify({ plan: ['Fetch redis replication stats', 'Audit cache memory fragmentation', 'Execute cluster reload'] }),
      thought_trace: 'Identified latency alert on auth-session-cache. Plan formulated: 3 sequential diagnostic & mitigation steps.'
    },
    {
      id: 'tsk_002',
      mission_id: sampleMissionId,
      step_order: 2,
      agent_name: 'DataOps Agent',
      title: 'Query telemetry and Redis replica offset logs',
      status: 'COMPLETED',
      input_payload: JSON.stringify({ metrics: ['replica_offset', 'connected_clients', 'used_memory'] }),
      output_payload: JSON.stringify({ replica_lag_bytes: 4892010, memory_fragmentation_ratio: 1.84 }),
      thought_trace: 'Telemetry confirms replica 2 is falling behind primary by ~4.8MB due to network packet drops.'
    },
    {
      id: 'tsk_003',
      mission_id: sampleMissionId,
      step_order: 3,
      agent_name: 'Policy Sentinel',
      title: 'Evaluate safety guardrails & cache flush risk assessment',
      status: 'COMPLETED',
      input_payload: JSON.stringify({ risk_factors: ['service_downtime_risk', 'data_loss_risk'] }),
      output_payload: JSON.stringify({ approved: true, risk_score: 25, reason: 'Non-destructive rolling reload within safety thresholds.' }),
      thought_trace: 'Risk score is 25 (below threshold of 70). Autonomous execution approved without human-in-the-loop gate.'
    },
    {
      id: 'tsk_004',
      mission_id: sampleMissionId,
      step_order: 4,
      agent_name: 'ToolRunner Agent',
      title: 'Execute rolling redis replica reload and verify sync',
      status: 'COMPLETED',
      input_payload: JSON.stringify({ action: 'flush_redis_cache', target: 'auth-session-cache-replica-2' }),
      output_payload: JSON.stringify({ status: 'SUCCESS', response_time_ms: 4.2, sync_status: 'HEALTHY' }),
      thought_trace: 'Command executed successfully. Replica re-synchronized. Cluster health restored.'
    }
  ];

  for (const st of sampleTasks) {
    runExec(
      `INSERT INTO mission_tasks (id, mission_id, step_order, agent_name, title, status, input_payload, output_payload, thought_trace)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [st.id, st.mission_id, st.step_order, st.agent_name, st.title, st.status, st.input_payload, st.output_payload, st.thought_trace]
    );
  }

  runExec(
    `INSERT INTO audit_logs (id, mission_id, actor, action, details) VALUES (?, ?, ?, ?, ?)`,
    [
      'aud_001',
      sampleMissionId,
      'NexusOps Autonomous Swarm',
      'MISSION_RESOLVED',
      'Mission auto-resolved in 4.8 seconds with 0 human intervention required.'
    ]
  );

  console.log('[Seed] Database successfully seeded with rich demo scenarios!');
}

if (require.main === module) {
  seedData()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('[Seed Error]:', err);
      process.exit(1);
    });
}

module.exports = { seedData };
