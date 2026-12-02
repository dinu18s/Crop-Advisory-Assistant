const { execBatch } = require('../config/db');

function initializeSchema() {
  const schemaSql = `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'operator',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS missions (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'incident_resolution',
      status TEXT NOT NULL DEFAULT 'PENDING',
      risk_score INTEGER NOT NULL DEFAULT 10,
      requires_hitl INTEGER NOT NULL DEFAULT 0,
      hitl_status TEXT NOT NULL DEFAULT 'NONE',
      hitl_comment TEXT,
      created_by TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      result_summary TEXT
    );

    CREATE TABLE IF NOT EXISTS mission_tasks (
      id TEXT PRIMARY KEY,
      mission_id TEXT NOT NULL,
      step_order INTEGER NOT NULL,
      agent_name TEXT NOT NULL,
      title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      input_payload TEXT,
      output_payload TEXT,
      thought_trace TEXT,
      started_at DATETIME,
      completed_at DATETIME,
      FOREIGN KEY (mission_id) REFERENCES missions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id TEXT PRIMARY KEY,
      mission_id TEXT,
      actor TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Mock external enterprise systems (for simulated agent interaction & live state mutation)
    CREATE TABLE IF NOT EXISTS crm_tickets (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      tier TEXT NOT NULL DEFAULT 'STANDARD',
      issue_title TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'OPEN',
      priority TEXT NOT NULL DEFAULT 'HIGH',
      assigned_agent TEXT,
      notes TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS cloud_incidents (
      id TEXT PRIMARY KEY,
      service_name TEXT NOT NULL,
      severity TEXT NOT NULL DEFAULT 'CRITICAL',
      error_log TEXT NOT NULL,
      cpu_usage INTEGER NOT NULL,
      memory_usage INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'DEGRADED',
      remediated_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS billing_transactions (
      id TEXT PRIMARY KEY,
      customer_email TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      status TEXT NOT NULL DEFAULT 'FAILED',
      failure_reason TEXT NOT NULL,
      refunded INTEGER NOT NULL DEFAULT 0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `;

  execBatch(schemaSql);
  console.log('[DB] Schema verified and tables created successfully.');
}

module.exports = {
  initializeSchema
};
