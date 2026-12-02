const http = require('http');

const BASE_URL = 'http://localhost:5000';

function makeRequest(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', chunk => { data += chunk; });
      res.on('end', () => {
        try {
          const parsed = JSON.parse(data);
          resolve({ status: res.statusCode, body: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, raw: data });
        }
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`Assertion failed: ${msg}`);
  }
}

async function waitForStatus(missionId, targetStatuses, token, timeoutMs = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const res = await makeRequest('GET', `/api/missions/${missionId}`, null, token);
    if (res.status === 200 && targetStatuses.includes(res.body.mission.status)) {
      return res.body;
    }
    await new Promise(r => setTimeout(r, 400));
  }
  throw new Error(`Timed out waiting for mission ${missionId} to reach ${targetStatuses.join('/')}`);
}

async function runTests() {
  console.log('🧪 Starting NexusOps AI Backend Integration Tests...\n');
  let token = null;

  try {
    // 1. Health check
    const health = await makeRequest('GET', '/health');
    assert(health.status === 200 && health.body.status === 'HEALTHY', 'Health check failed');
    console.log(`[PASS] Health check: status ${health.status} (${health.body.status})`);

    // 2. Login as seeded admin
    const loginRes = await makeRequest('POST', '/api/auth/login', {
      email: 'admin@nexusops.ai',
      password: 'password123'
    });
    assert(loginRes.status === 200 && loginRes.body.token, 'Admin login failed');
    token = loginRes.body.token;
    console.log(`[PASS] Login seeded admin: status ${loginRes.status} (token received)`);

    // 3. Get profile
    const profileRes = await makeRequest('GET', '/api/auth/me', null, token);
    assert(profileRes.status === 200 && profileRes.body.user.email === 'admin@nexusops.ai', 'Profile mismatch');
    console.log(`[PASS] Authenticated profile: status ${profileRes.status} (${profileRes.body.user.name})`);

    // 4. Query agents
    const agentsRes = await makeRequest('GET', '/api/agents');
    assert(agentsRes.status === 200 && agentsRes.body.count === 5, 'Expected 5 agents');
    console.log(`[PASS] Agent squad count: ${agentsRes.body.count} agents active`);

    // 5. Query system stats & reset mock data
    const resetRes = await makeRequest('POST', '/api/system/reset-mock-data', {}, token);
    assert(resetRes.status === 200 && resetRes.body.success, 'Reset mock data failed');
    const statsRes = await makeRequest('GET', '/api/system/stats');
    assert(statsRes.status === 200 && statsRes.body.stats, 'Stats query failed');
    console.log(`[PASS] System stats: MTTR reduction ${statsRes.body.stats.mttrReductionPercent}%, Autonomous rate ${statsRes.body.stats.autonomousRatePercent}%`);

    // 6. Launch autonomous low-risk scenario (shipping-sla) and wait for completion
    const scenarioRes = await makeRequest('POST', '/api/missions/scenarios/shipping-sla', {}, token);
    assert(scenarioRes.status === 201 && scenarioRes.body.missionId, 'Scenario launch failed');
    console.log(`[PASS] Launch autonomous scenario: missionId ${scenarioRes.body.missionId}`);

    const completedBody = await waitForStatus(scenarioRes.body.missionId, ['COMPLETED'], token);
    assert(completedBody.tasks.length === 5, 'Expected 5 tasks');
    assert(completedBody.tasks.every(t => t.status === 'COMPLETED'), 'Expected all tasks COMPLETED');
    console.log(`[PASS] Autonomous scenario completed with ${completedBody.tasks.length}/5 tasks verified`);

    // 7. Launch high-risk HITL scenario (payment-outage), verify AWAITING_APPROVAL, approve, verify COMPLETED
    const hitlRes = await makeRequest('POST', '/api/missions/scenarios/payment-outage', {}, token);
    assert(hitlRes.status === 201 && hitlRes.body.missionId, 'HITL scenario launch failed');
    console.log(`[PASS] Launch HITL scenario: missionId ${hitlRes.body.missionId}`);

    const gatedBody = await waitForStatus(hitlRes.body.missionId, ['AWAITING_APPROVAL'], token);
    const sentinel = gatedBody.tasks.find(t => t.agent_name === 'Policy Sentinel');
    assert(sentinel && sentinel.status === 'AWAITING_APPROVAL', 'Policy Sentinel task should be AWAITING_APPROVAL');
    console.log(`[PASS] HITL gate triggered accurately (risk_score: ${gatedBody.mission.risk_score}/100)`);

    const approveRes = await makeRequest('POST', `/api/missions/${hitlRes.body.missionId}/hitl-action`, {
      decision: 'APPROVED',
      comment: 'Verified in automated test suite'
    }, token);
    assert(approveRes.status === 200 && approveRes.body.success, 'HITL approve failed');

    const hitlDone = await waitForStatus(hitlRes.body.missionId, ['COMPLETED'], token);
    assert(hitlDone.tasks.every(t => t.status === 'COMPLETED'), 'Expected all tasks COMPLETED after approval');
    console.log(`[PASS] HITL approval resumed swarm and completed mission ${hitlRes.body.missionId}`);

    // 8. Verify mock systems updated and reset cleanly for user demo
    const mockRes = await makeRequest('GET', '/api/system/mock-data');
    const txn = mockRes.body.data.billing.find(b => b.id === 'TXN-9011');
    assert(txn && txn.status === 'REFUNDED', 'Expected TXN-9011 to be REFUNDED after payment-outage resolution');
    console.log('[PASS] Enterprise billing ledger mutated to REFUNDED by ToolRunner Agent');

    await makeRequest('POST', '/api/system/reset-mock-data', {}, token);

    // 9. Verify 404 for unknown mission
    const notFoundRes = await makeRequest('GET', '/api/missions/msn_does_not_exist', null, token);
    assert(notFoundRes.status === 404, 'Expected 404 for unknown mission');
    console.log('[PASS] Unknown mission properly returns HTTP 404');

    console.log('\n🎉 ALL INTEGRATION TESTS PASSED WITH 100% SUCCESS!');
  } catch (err) {
    console.error('\n❌ Test execution failed:', err.message);
    process.exit(1);
  }
}

if (require.main === module) {
  runTests();
}

module.exports = { runTests };
