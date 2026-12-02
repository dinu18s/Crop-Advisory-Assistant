const { v4: uuidv4 } = require('uuid');
const { queryGet, queryAll, runExec } = require('../config/db');
const { generatePlanWithAI } = require('./geminiClient');
const { executeTool } = require('../tools/toolRegistry');
const sseManager = require('../utils/sseManager');

// Sleep helper to provide realistic streaming intervals
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function startMission(missionId) {
  const mission = queryGet('SELECT * FROM missions WHERE id = ?', [missionId]);
  if (!mission) throw new Error('Mission not found');

  console.log(`[Orchestrator] Starting mission: ${mission.title} (${missionId})`);

  // Update status to IN_PROGRESS
  runExec('UPDATE missions SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', ['IN_PROGRESS', missionId]);
  sseManager.broadcast(missionId, 'mission_update', { status: 'IN_PROGRESS', missionId });

  // 1. Generate plan using Gemini / Reasoning Engine
  sseManager.broadcast(missionId, 'agent_log', {
    agent: 'Nexus Orchestrator',
    message: 'Analyzing mission objectives and querying enterprise context...'
  });

  await delay(800);
  const planData = await generatePlanWithAI(mission.title, mission.description);

  // Update mission metadata
  runExec(
    `UPDATE missions SET category = ?, risk_score = ?, requires_hitl = ? WHERE id = ?`,
    [planData.category, planData.estimated_risk_score, planData.requires_hitl ? 1 : 0, missionId]
  );

  // Insert tasks into database
  for (const step of planData.plan_steps) {
    const taskId = `tsk_${uuidv4().substring(0, 8)}`;
    runExec(
      `INSERT INTO mission_tasks (id, mission_id, step_order, agent_name, title, status, input_payload, thought_trace)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        taskId,
        missionId,
        step.step_order,
        step.agent_name,
        step.title,
        'PENDING',
        JSON.stringify({ tool: step.tool_to_use, params: step.tool_params }),
        step.thought_trace
      ]
    );
  }

  sseManager.broadcast(missionId, 'plan_ready', {
    risk_score: planData.estimated_risk_score,
    requires_hitl: planData.requires_hitl,
    total_steps: planData.plan_steps.length
  });

  // 2. Execute tasks sequentially
  await executePendingTasks(missionId);
}

async function executePendingTasks(missionId) {
  const tasks = queryAll('SELECT * FROM mission_tasks WHERE mission_id = ? ORDER BY step_order ASC', [missionId]);

  for (const task of tasks) {
    // If task was already completed, skip
    if (task.status === 'COMPLETED') continue;

    const mission = queryGet('SELECT * FROM missions WHERE id = ?', [missionId]);
    if (mission.status === 'REJECTED' || mission.status === 'AWAITING_APPROVAL') {
      console.log(`[Orchestrator] Halting execution loop for mission ${missionId} (status: ${mission.status})`);
      return;
    }

    // Check if this task is Policy Sentinel and mission requires HITL
    if (task.agent_name === 'Policy Sentinel' && mission.requires_hitl && mission.hitl_status === 'NONE') {
      console.log(`[Orchestrator] HITL checkpoint hit for mission ${missionId}`);
      // Mark task as AWAITING_APPROVAL
      runExec('UPDATE mission_tasks SET status = ?, started_at = CURRENT_TIMESTAMP WHERE id = ?', ['AWAITING_APPROVAL', task.id]);
      sseManager.broadcast(missionId, 'task_update', { taskId: task.id, status: 'AWAITING_APPROVAL', agent: task.agent_name, title: task.title, thought: task.thought_trace });

      await delay(600);
      // Mark mission as AWAITING_APPROVAL
      runExec(
        'UPDATE missions SET status = ?, hitl_status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        ['AWAITING_APPROVAL', 'PENDING', missionId]
      );

      runExec(
        `INSERT INTO audit_logs (id, mission_id, actor, action, details) VALUES (?, ?, ?, ?, ?)`,
        [
          `aud_${uuidv4().substring(0, 8)}`,
          missionId,
          'Policy Sentinel Agent',
          'HITL_GATE_TRIGGERED',
          `Risk score (${mission.risk_score}/100) exceeded autonomous safety threshold. Human authorization required.`
        ]
      );

      sseManager.broadcast(missionId, 'hitl_required', {
        missionId,
        riskScore: mission.risk_score,
        agent: 'Policy Sentinel',
        message: 'High-risk operational action detected. Awaiting Human-in-the-Loop approval.'
      });

      return; // Stop here and await human approval!
    }

    // Normal task execution
    runExec('UPDATE mission_tasks SET status = ?, started_at = CURRENT_TIMESTAMP WHERE id = ?', ['IN_PROGRESS', task.id]);
    sseManager.broadcast(missionId, 'task_update', {
      taskId: task.id,
      status: 'IN_PROGRESS',
      agent: task.agent_name,
      title: task.title,
      thought: task.thought_trace
    });

    await delay(1000); // Simulate realistic multi-agent reasoning latency

    // Check if task invokes an external tool
    let toolResult = null;
    let inputData = {};
    try {
      inputData = JSON.parse(task.input_payload || '{}');
    } catch (e) {}

    if (inputData && inputData.tool) {
      sseManager.broadcast(missionId, 'tool_invoked', {
        taskId: task.id,
        tool: inputData.tool,
        params: inputData.params
      });
      await delay(600);
      toolResult = await executeTool(inputData.tool, inputData.params || {});
    }

    // Mark task completed
    runExec(
      `UPDATE mission_tasks SET status = ?, output_payload = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?`,
      ['COMPLETED', JSON.stringify(toolResult || { status: 'SUCCESS', verified: true }), task.id]
    );

    sseManager.broadcast(missionId, 'task_update', {
      taskId: task.id,
      status: 'COMPLETED',
      agent: task.agent_name,
      output: toolResult
    });

    await delay(500);
  }

  // All tasks completed! Finalize mission
  const summary = 'All multi-agent stages successfully completed with cross-system verification and full audit trail.';
  runExec(
    `UPDATE missions SET status = ?, result_summary = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    ['COMPLETED', summary, missionId]
  );

  runExec(
    `INSERT INTO audit_logs (id, mission_id, actor, action, details) VALUES (?, ?, ?, ?, ?)`,
    [`aud_${uuidv4().substring(0, 8)}`, missionId, 'NexusOps Swarm', 'MISSION_COMPLETED', summary]
  );

  sseManager.broadcast(missionId, 'mission_completed', {
    missionId,
    status: 'COMPLETED',
    resultSummary: summary
  });

  console.log(`[Orchestrator] Mission ${missionId} finished successfully.`);
}

async function handleHitlDecision(missionId, decision, comment, operatorName) {
  const mission = queryGet('SELECT * FROM missions WHERE id = ?', [missionId]);
  if (!mission) {
    const err = new Error('Mission not found');
    err.status = 404;
    throw err;
  }

  if (mission.status !== 'AWAITING_APPROVAL') {
    const err = new Error(`Mission is not awaiting approval (current status: ${mission.status})`);
    err.status = 400;
    throw err;
  }

  if (decision === 'APPROVED') {
    runExec(
      `UPDATE missions SET status = ?, hitl_status = ?, hitl_comment = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      ['IN_PROGRESS', 'APPROVED', comment || 'Approved by operator', missionId]
    );

    runExec(
      `INSERT INTO audit_logs (id, mission_id, actor, action, details) VALUES (?, ?, ?, ?, ?)`,
      [
        `aud_${uuidv4().substring(0, 8)}`,
        missionId,
        operatorName || 'Human Operator',
        'HITL_APPROVED',
        `Human operator authorized high-risk action. Comment: ${comment || 'N/A'}`
      ]
    );

    // Complete the Sentinel task with verification output
    const sentinelTask = queryGet(
      "SELECT id FROM mission_tasks WHERE mission_id = ? AND agent_name = 'Policy Sentinel' AND status != 'COMPLETED'",
      [missionId]
    );
    if (sentinelTask) {
      const approvalPayload = JSON.stringify({
        status: 'APPROVED',
        operator: operatorName || 'Human Operator',
        comment: comment || 'Approved by operator'
      });
      runExec(
        "UPDATE mission_tasks SET status = 'COMPLETED', output_payload = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?",
        [approvalPayload, sentinelTask.id]
      );
    }

    sseManager.broadcast(missionId, 'hitl_resolved', {
      decision: 'APPROVED',
      comment,
      operator: operatorName
    });

    // Resume remaining tasks (e.g. ToolRunner)
    setTimeout(() => {
      executePendingTasks(missionId).catch((err) => {
        console.error(`[Orchestrator] Resumed execution error for ${missionId}:`, err);
        runExec('UPDATE missions SET status = ?, result_summary = ? WHERE id = ?', ['FAILED', err.message, missionId]);
      });
    }, 500);

    return { success: true, message: 'Action approved. Swarm resuming execution.' };
  } else {
    // REJECTED
    const abortSummary = `Mission aborted at Policy Sentinel HITL gate by ${operatorName || 'Human Operator'}. Reason: ${comment || 'Risk unacceptable'}`;
    runExec(
      `UPDATE missions SET status = ?, hitl_status = ?, hitl_comment = ?, result_summary = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      ['REJECTED', 'REJECTED', comment || 'Rejected by operator', abortSummary, missionId]
    );

    const sentinelTask = queryGet(
      "SELECT id FROM mission_tasks WHERE mission_id = ? AND agent_name = 'Policy Sentinel' AND status != 'COMPLETED'",
      [missionId]
    );
    if (sentinelTask) {
      runExec(
        "UPDATE mission_tasks SET status = 'REJECTED', output_payload = ?, completed_at = CURRENT_TIMESTAMP WHERE id = ?",
        [JSON.stringify({ status: 'REJECTED', operator: operatorName || 'Human Operator', comment: comment || 'Rejected' }), sentinelTask.id]
      );
    }

    runExec(
      `INSERT INTO audit_logs (id, mission_id, actor, action, details) VALUES (?, ?, ?, ?, ?)`,
      [
        `aud_${uuidv4().substring(0, 8)}`,
        missionId,
        operatorName || 'Human Operator',
        'HITL_REJECTED',
        `Human operator aborted mission execution. Reason: ${comment || 'Risk unacceptable'}`
      ]
    );

    sseManager.broadcast(missionId, 'hitl_resolved', {
      decision: 'REJECTED',
      comment,
      operator: operatorName
    });

    return { success: true, message: 'Action rejected. Mission safely aborted.' };
  }
}

module.exports = {
  startMission,
  executePendingTasks,
  handleHitlDecision
};
