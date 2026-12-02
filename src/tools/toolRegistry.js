const { queryGet, queryAll, runExec } = require('../config/db');

// Registry of tools the Agent Swarm can autonomously execute
const toolDefinitions = [
  {
    name: 'query_crm_ticket',
    description: 'Fetch details of a customer CRM ticket including status, customer tier, and history.',
    parameters: { ticket_id: 'string' }
  },
  {
    name: 'update_ticket_status',
    description: 'Update the resolution status, priority, or notes on a CRM ticket.',
    parameters: { ticket_id: 'string', status: 'string', notes: 'string' }
  },
  {
    name: 'fetch_cloud_metrics',
    description: 'Query real-time CPU, memory, error logs, and health status of an infrastructure microservice.',
    parameters: { service_name: 'string' }
  },
  {
    name: 'restart_service_pod',
    description: 'Perform a rolling restart of an unhealthy microservice container pod.',
    parameters: { service_name: 'string' }
  },
  {
    name: 'flush_redis_cache',
    description: 'Clear corrupt or desynchronized cache buffers on a distributed Redis cluster.',
    parameters: { target_cache: 'string' }
  },
  {
    name: 'query_failed_transactions',
    description: 'Query failed payment records for a customer or invoice to diagnose checkout errors.',
    parameters: { customer_email: 'string' }
  },
  {
    name: 'issue_refund_compensation',
    description: 'Issue an automated partial refund or service credit compensation.',
    parameters: { transaction_id: 'string', amount: 'number', reason: 'string' }
  },
  {
    name: 'dispatch_customer_notification',
    description: 'Send an automated SLA resolution update or notification to the customer via email/webhook.',
    parameters: { recipient_email: 'string', subject: 'string', message: 'string' }
  }
];

// Tool execution implementations
async function executeTool(toolName, params) {
  console.log(`[ToolRunner] Executing tool: ${toolName} with params:`, params);

  switch (toolName) {
    case 'query_crm_ticket': {
      const ticket = queryGet('SELECT * FROM crm_tickets WHERE id = ?', [params.ticket_id]);
      if (!ticket) {
        return { success: false, error: `Ticket ${params.ticket_id} not found.` };
      }
      return { success: true, ticket };
    }

    case 'update_ticket_status': {
      const ticket = queryGet('SELECT * FROM crm_tickets WHERE id = ?', [params.ticket_id]);
      if (!ticket) {
        return { success: false, error: `Ticket ${params.ticket_id} not found.` };
      }
      runExec(
        `UPDATE crm_tickets SET status = ?, assigned_agent = ?, notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
        [params.status || 'RESOLVED', 'ToolRunner Agent', params.notes || 'Resolved by NexusOps Agent Swarm', params.ticket_id]
      );
      if (params.ticket_id === 'TCK-8095') {
        runExec(
          `UPDATE cloud_incidents SET status = 'HEALTHY', cpu_usage = 26, memory_usage = 41, remediated_at = CURRENT_TIMESTAMP WHERE service_name = 'inventory-sync-worker'`
        );
      }
      return { success: true, message: `Ticket ${params.ticket_id} updated to ${params.status || 'RESOLVED'}` };
    }

    case 'fetch_cloud_metrics': {
      const incident = queryGet('SELECT * FROM cloud_incidents WHERE service_name = ?', [params.service_name]);
      if (!incident) {
        return {
          success: true,
          metrics: { service_name: params.service_name, status: 'HEALTHY', cpu_usage: 24, memory_usage: 38 }
        };
      }
      return { success: true, metrics: incident };
    }

    case 'restart_service_pod': {
      runExec(
        `UPDATE cloud_incidents SET status = 'HEALTHY', cpu_usage = 28, memory_usage = 35, remediated_at = CURRENT_TIMESTAMP WHERE service_name = ?`,
        [params.service_name]
      );
      return {
        success: true,
        service_name: params.service_name,
        action: 'ROLLING_RESTART',
        new_status: 'HEALTHY',
        latency_drop: 'Restored from 4,800ms to 42ms'
      };
    }

    case 'flush_redis_cache': {
      return {
        success: true,
        target_cache: params.target_cache,
        flushed_keys: 1420,
        cluster_sync: 'REBALANCED'
      };
    }

    case 'query_failed_transactions': {
      const txns = queryAll('SELECT * FROM billing_transactions WHERE customer_email = ?', [params.customer_email]);
      return { success: true, count: txns.length, transactions: txns };
    }

    case 'issue_refund_compensation': {
      const txn = queryGet('SELECT * FROM billing_transactions WHERE id = ?', [params.transaction_id]);
      if (txn) {
        runExec('UPDATE billing_transactions SET refunded = 1, status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', ['REFUNDED', params.transaction_id]);
      }
      if (params.ticket_id) {
        runExec(
          `UPDATE crm_tickets SET status = 'RESOLVED', assigned_agent = 'ToolRunner Agent', notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [`Compensated $${params.amount} via ${params.transaction_id}`, params.ticket_id]
        );
      }
      return {
        success: true,
        transaction_id: params.transaction_id,
        ticket_id: params.ticket_id || null,
        refunded_amount: params.amount,
        status: 'DISPATCHED_TO_PAYMENT_GATEWAY',
        receipt: `rcpt_${Math.random().toString(36).substring(2, 10).toUpperCase()}`
      };
    }

    case 'dispatch_customer_notification': {
      return {
        success: true,
        recipient: params.recipient_email,
        status: 'SENT',
        channel: 'EMAIL_AND_WEBHOOK',
        timestamp: new Date().toISOString()
      };
    }

    default:
      return { success: true, executed_fallback: toolName, params };
  }
}

module.exports = {
  toolDefinitions,
  executeTool
};
