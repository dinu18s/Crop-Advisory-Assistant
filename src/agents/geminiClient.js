const { GoogleGenerativeAI } = require('@google/generative-ai');

let geminiClient = null;

function getGeminiClient() {
  if (process.env.GEMINI_API_KEY && !geminiClient) {
    try {
      geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
      console.log('[Gemini] Initialized Google Gemini client successfully.');
    } catch (err) {
      console.warn('[Gemini] Failed to initialize Gemini client:', err.message);
    }
  }
  return geminiClient;
}

// Generate execution plan using Gemini or Fallback
async function generatePlanWithAI(missionTitle, missionDescription) {
  const client = getGeminiClient();

  if (client) {
    try {
      const model = client.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const prompt = `
You are the Nexus Orchestrator, an elite autonomous enterprise operational AI agent.
Your task is to decompose the following business mission into 5 structured execution steps:
Mission Title: "${missionTitle}"
Description: "${missionDescription}"

The agent squad consists of:
1. "Nexus Orchestrator" (Planner & Decomposer)
2. "DataOps Agent" (Data & Telemetry Retrieval)
3. "Root Cause Analyst" (Reasoning & Diagnosis)
4. "Policy Sentinel" (Guardrail, Security & Compliance Audit)
5. "ToolRunner Agent" (Action Execution & System Dispatch)

Return ONLY valid JSON in this exact structure without markdown backticks:
{
  "category": "incident_resolution" | "customer_escalation" | "infrastructure_remediation" | "operations",
  "estimated_risk_score": 10-100,
  "requires_hitl": true | false,
  "plan_steps": [
    {
      "step_order": 1,
      "agent_name": "Nexus Orchestrator",
      "title": "Short title",
      "thought_trace": "Detailed reasoning of what the agent is thinking and analyzing",
      "tool_to_use": "string or null",
      "tool_params": {}
    }
  ]
}
      `;

      const result = await model.generateContent(prompt);
      const text = result.response.text().trim();
      const cleanJson = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
      const parsed = JSON.parse(cleanJson);
      if (parsed && Array.isArray(parsed.plan_steps) && parsed.plan_steps.length > 0) {
        return {
          category: parsed.category || 'incident_resolution',
          estimated_risk_score: typeof parsed.estimated_risk_score === 'number' ? parsed.estimated_risk_score : 50,
          requires_hitl: Boolean(parsed.requires_hitl),
          plan_steps: parsed.plan_steps.map((s, idx) => ({
            step_order: s.step_order || idx + 1,
            agent_name: s.agent_name || 'Nexus Orchestrator',
            title: s.title || `Execution Step ${idx + 1}`,
            thought_trace: s.thought_trace || 'Autonomous reasoning step.',
            tool_to_use: s.tool_to_use || null,
            tool_params: s.tool_params || {}
          }))
        };
      }
    } catch (err) {
      console.warn('[Gemini] Plan generation encountered an error or quota limit, using deterministic engine:', err.message);
    }
  }

  // Fallback intelligent agent reasoning engine
  return generateDeterministicPlan(missionTitle, missionDescription);
}

function generateDeterministicPlan(title, description) {
  const lower = (title + ' ' + description).toLowerCase();

  let category = 'incident_resolution';
  let isPayment = lower.includes('payment') || lower.includes('billing') || lower.includes('stripe') || lower.includes('refund');
  let isCloud = lower.includes('cloud') || lower.includes('pod') || lower.includes('latency') || lower.includes('memory') || lower.includes('cpu') || lower.includes('redis');
  let isShipping = lower.includes('ship') || lower.includes('warehouse') || lower.includes('delivery') || lower.includes('order');

  if (isPayment) {
    category = 'customer_escalation';
    return {
      category,
      estimated_risk_score: 75,
      requires_hitl: true, // Requires human approval because money/refunds are involved!
      plan_steps: [
        {
          step_order: 1,
          agent_name: 'Nexus Orchestrator',
          title: 'Decompose payment escalation and construct cross-system diagnostic graph',
          thought_trace: 'Analyzing incoming payment failure spike. Correlating CRM customer reports with gateway transaction logs.',
          tool_to_use: 'query_crm_ticket',
          tool_params: { ticket_id: 'TCK-8092' }
        },
        {
          step_order: 2,
          agent_name: 'DataOps Agent',
          title: 'Query transactional ledger & gateway error logs',
          thought_trace: 'Fetching billing records for impacted enterprise accounts. Detected 320 timed-out charges due to network packet drop.',
          tool_to_use: 'query_failed_transactions',
          tool_params: { customer_email: 'billing-ops@stripe-partner.eu' }
        },
        {
          step_order: 3,
          agent_name: 'Root Cause Analyst',
          title: 'Perform chain-of-thought diagnosis & synthesize root cause',
          thought_trace: 'Identified root cause: Connection pool saturation on payment-gateway-svc caused HTTP 504 timeouts. Invoices were marked failed erroneously while authorization was pending.',
          tool_to_use: null,
          tool_params: {}
        },
        {
          step_order: 4,
          agent_name: 'Policy Sentinel',
          title: 'Audit enterprise compliance policy & compute financial risk score',
          thought_trace: 'Proposed mitigation: Reissue charges and dispatch $1,250 refund credit. Financial threshold exceeded corporate $500 autonomous cap. Halting for Human-in-the-Loop authorization.',
          tool_to_use: null,
          tool_params: {}
        },
        {
          step_order: 5,
          agent_name: 'ToolRunner Agent',
          title: 'Dispatch automated compensations and update enterprise CRM ticket',
          thought_trace: 'Post-approval execution: Initiating payment gateway compensation receipt, resolving ticket TCK-8092, and notifying customer via verified webhook.',
          tool_to_use: 'issue_refund_compensation',
          tool_params: { transaction_id: 'TXN-9011', ticket_id: 'TCK-8092', amount: 1250.00, reason: 'SLA timeout auto-credit' }
        }
      ]
    };
  }

  if (isCloud) {
    category = 'infrastructure_remediation';
    return {
      category,
      estimated_risk_score: 80,
      requires_hitl: true, // Rolling restart of critical service needs approval
      plan_steps: [
        {
          step_order: 1,
          agent_name: 'Nexus Orchestrator',
          title: 'Triage infrastructure telemetry & isolate microservice alert',
          thought_trace: 'Alert triggered for payment-gateway-svc: Heap memory at 98.4%. Formulating diagnostic task chain.',
          tool_to_use: 'fetch_cloud_metrics',
          tool_params: { service_name: 'payment-gateway-svc' }
        },
        {
          step_order: 2,
          agent_name: 'DataOps Agent',
          title: 'Inspect container stderr logs & garbage collection pauses',
          thought_trace: 'Log dump analysis reveals PooledByteBufAllocator leak in Netty thread. CPU spiking to 94%. Immediate remediation necessary.',
          tool_to_use: null,
          tool_params: {}
        },
        {
          step_order: 3,
          agent_name: 'Root Cause Analyst',
          title: 'Determine failure vector and select optimal remediation runbook',
          thought_trace: 'Diagnosed: Unreleased direct byte buffers in connection pool. Recommended action: Execute rolling zero-downtime container pod reload and flush stale session buffer.',
          tool_to_use: null,
          tool_params: {}
        },
        {
          step_order: 4,
          agent_name: 'Policy Sentinel',
          title: 'Verify production change window & evaluate downtime blast radius',
          thought_trace: 'Target service is Tier-1 production gateway. Blast radius risk score calculated at 80/100. Governance policy requires SRE Human-In-The-Loop approval before pod restart.',
          tool_to_use: null,
          tool_params: {}
        },
        {
          step_order: 5,
          agent_name: 'ToolRunner Agent',
          title: 'Execute zero-downtime rolling pod restart and verify health metrics',
          thought_trace: 'Approved by human operator. Rolling restart triggered on Kubernetes pod cluster. Memory dropped from 98% to 35%. Health restored.',
          tool_to_use: 'restart_service_pod',
          tool_params: { service_name: 'payment-gateway-svc' }
        }
      ]
    };
  }

  // Default general autonomous operations plan
  return {
    category: 'operations',
    estimated_risk_score: 30,
    requires_hitl: false, // Low risk, runs completely autonomously!
    plan_steps: [
      {
        step_order: 1,
        agent_name: 'Nexus Orchestrator',
        title: 'Analyze operational mission objective & query context',
        thought_trace: `Deconstructing mission "${title}". Mapping target dependencies across enterprise systems.`,
        tool_to_use: 'query_crm_ticket',
        tool_params: { ticket_id: 'TCK-8095' }
      },
      {
        step_order: 2,
        agent_name: 'DataOps Agent',
        title: 'Extract telemetry & aggregate operational state',
        thought_trace: 'Retrieved operational telemetry. Correlated cross-system status across CRM and backend services.',
        tool_to_use: 'fetch_cloud_metrics',
        tool_params: { service_name: 'inventory-sync-worker' }
      },
      {
        step_order: 3,
        agent_name: 'Root Cause Analyst',
        title: 'Synthesize operational bottlenecks and determine action path',
        thought_trace: 'Evaluated system signals. Discrepancy identified in event queue synchronization. Action path clear for automated resolution.',
        tool_to_use: null,
        tool_params: {}
      },
      {
        step_order: 4,
        agent_name: 'Policy Sentinel',
        title: 'Verify operational safety guardrails',
        thought_trace: 'Action within standard automated operational envelope. Risk score is 30/100 (below threshold of 70). No human intervention needed.',
        tool_to_use: null,
        tool_params: {}
      },
      {
        step_order: 5,
        agent_name: 'ToolRunner Agent',
        title: 'Execute operational sync and update enterprise ticket',
        thought_trace: 'Dispatched resolution to CRM. Marked ticket resolved and sent confirmation notification to stakeholders.',
        tool_to_use: 'update_ticket_status',
        tool_params: { ticket_id: 'TCK-8095', status: 'RESOLVED', notes: 'Autonomously synced by NexusOps Swarm' }
      }
    ]
  };
}

module.exports = {
  getGeminiClient,
  generatePlanWithAI
};
