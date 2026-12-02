const express = require('express');
const router = express.Router();
const { toolDefinitions } = require('../tools/toolRegistry');

const agentSquad = [
  {
    id: 'agent_nexus_orchestrator',
    name: 'Nexus Orchestrator',
    role: 'Planner & DAG Decomposer',
    model: 'Gemini 1.5 Flash / Reasoning Mesh',
    status: 'ACTIVE',
    color: 'indigo',
    description: 'Ingests high-level incident signals, breaks them down into an execution graph with dependencies, and coordinates squad handoffs.',
    capabilities: ['Goal Decomposition', 'DAG Task Sequencing', 'Dynamic Swarm Coordination'],
    tools: ['query_crm_ticket', 'fetch_cloud_metrics']
  },
  {
    id: 'agent_dataops',
    name: 'DataOps Agent',
    role: 'Telemetry & Signal Extraction',
    model: 'Gemini 1.5 Flash / Fast Retrieval',
    status: 'ACTIVE',
    color: 'emerald',
    description: 'Interfaces with internal CRM, ERP, and observability endpoints to retrieve real-time logs, customer context, and error stacks.',
    capabilities: ['Log Parsing', 'Customer Tier Correlation', 'Transactional Ledger Inspection'],
    tools: ['query_crm_ticket', 'query_failed_transactions', 'fetch_cloud_metrics']
  },
  {
    id: 'agent_rca',
    name: 'Root Cause Analyst',
    role: 'Chain-of-Thought Diagnosis',
    model: 'Gemini 1.5 Pro / Deep Thought',
    status: 'ACTIVE',
    color: 'cyan',
    description: 'Applies deep causal inference across fragmented telemetry signals to pinpoint underlying failure modes and select runbooks.',
    capabilities: ['Hypothesis Testing', 'Anomaly Detection', 'Runbook Synthesis'],
    tools: []
  },
  {
    id: 'agent_sentinel',
    name: 'Policy Sentinel',
    role: 'Governance & Risk Guardrail',
    model: 'Gemini 1.5 Flash / Safety Evaluator',
    status: 'ACTIVE',
    color: 'amber',
    description: 'Enforces corporate policies, financial spending caps, and blast radius thresholds. Triggers Human-In-The-Loop gate if risk score > 70.',
    capabilities: ['SLA Compliance Audit', 'Budget Cap Enforcement', 'Human-in-the-Loop Gating'],
    tools: []
  },
  {
    id: 'agent_toolrunner',
    name: 'ToolRunner Agent',
    role: 'Action & API Dispatcher',
    model: 'Gemini 1.5 Flash / Function Calling',
    status: 'ACTIVE',
    color: 'purple',
    description: 'Safely triggers approved operational actions across production systems (pod reload, refund issuance, ticket resolution, customer notification).',
    capabilities: ['Autonomous Action Dispatch', 'Idempotent API Execution', 'Audit Log Generation'],
    tools: ['restart_service_pod', 'flush_redis_cache', 'issue_refund_compensation', 'update_ticket_status', 'dispatch_customer_notification']
  }
];

router.get('/', (req, res) => {
  res.json({
    success: true,
    count: agentSquad.length,
    agents: agentSquad,
    availableTools: toolDefinitions
  });
});

module.exports = router;
