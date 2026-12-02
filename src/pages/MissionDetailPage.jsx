import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { missionService } from '../services/api';
import { formatLocalTime } from '../utils/dateFormat';
import AgentMeshVisualizer from '../components/AgentMeshVisualizer';
import TaskStepTimeline from '../components/TaskStepTimeline';
import LiveReasoningStream from '../components/LiveReasoningStream';
import HitlApprovalModal from '../components/HitlApprovalModal';
import { ArrowLeft, ShieldAlert, CheckCircle2, AlertTriangle, RefreshCw } from 'lucide-react';

export default function MissionDetailPage() {
  const { id } = useParams();
  const [mission, setMission] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [logs, setLogs] = useState([]);
  const [activeAgent, setActiveAgent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [showHitlModal, setShowHitlModal] = useState(false);

  const appendLog = useCallback((entry) => {
    setLogs((prev) => {
      const exists = prev.some(
        (item) => item.agent === entry.agent && item.text === entry.text && item.type === entry.type
      );
      if (exists) return prev;
      return [...prev, entry];
    });
  }, []);

  const fetchMission = useCallback(async () => {
    try {
      const res = await missionService.getById(id);
      setMission(res.mission);
      setTasks(res.tasks || []);
      setErrorMsg('');

      if (res.mission.status === 'AWAITING_APPROVAL') {
        setShowHitlModal(true);
      }

      // Hydrate initial log stream when viewing historical or already-started missions
      if (res.tasks && res.tasks.length > 0) {
        setLogs((prev) => {
          if (prev.length > 1) return prev;
          const hydrated = [];
          for (const t of res.tasks) {
            if (t.status !== 'PENDING' && t.thought_trace) {
              hydrated.push({
                agent: t.agent_name,
                text: `[Thinking] ${t.thought_trace}`,
                timestamp: formatLocalTime(t.started_at || res.mission.created_at),
                type: t.status === 'AWAITING_APPROVAL' ? 'HITL_ALERT' : 'THOUGHT'
              });
            }
          }
          if (res.mission.status === 'COMPLETED') {
            hydrated.push({
              agent: 'Nexus Orchestrator',
              text: '🎉 MISSION COMPLETED: All verification gates passed. Operational state healthy.',
              timestamp: formatLocalTime(res.mission.updated_at),
              type: 'COMPLETED'
            });
          }
          return hydrated.length > 0 ? hydrated : prev;
        });
      }
    } catch (err) {
      console.error('[Mission Detail Error]:', err);
      setErrorMsg(err?.response?.data?.message || 'Unable to load mission details.');
      setMission(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    setLoading(true);
    setMission(null);
    setTasks([]);
    setLogs([]);
    setActiveAgent(null);
    setShowHitlModal(false);
    setErrorMsg('');

    fetchMission();

    // Connect to Server-Sent Events (SSE) stream for real-time live events
    const streamUrl = missionService.getStreamUrl(id);
    const eventSource = new EventSource(streamUrl);

    eventSource.addEventListener('CONNECTED', () => {
      appendLog({
        agent: 'Orchestrator',
        text: 'Stream connected. Listening to multi-agent telemetry...',
        timestamp: new Date().toLocaleTimeString(),
        type: 'SYSTEM'
      });
    });

    eventSource.addEventListener('mission_update', () => {
      fetchMission();
    });

    eventSource.addEventListener('plan_ready', () => {
      fetchMission();
    });

    eventSource.addEventListener('agent_log', (e) => {
      const data = JSON.parse(e.data);
      setActiveAgent(data.agent);
      appendLog({
        agent: data.agent,
        text: data.message,
        timestamp: new Date().toLocaleTimeString(),
        type: 'LOG'
      });
    });

    eventSource.addEventListener('task_update', (e) => {
      const data = JSON.parse(e.data);
      setActiveAgent(data.agent);
      fetchMission();

      if (data.thought) {
        appendLog({
          agent: data.agent,
          text: `[Thinking] ${data.thought}`,
          timestamp: new Date().toLocaleTimeString(),
          type: 'THOUGHT'
        });
      }
    });

    eventSource.addEventListener('tool_invoked', (e) => {
      const data = JSON.parse(e.data);
      appendLog({
        agent: 'ToolRunner Agent',
        text: `Invoked Tool: ${data.tool}(${JSON.stringify(data.params)})`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'TOOL_CALL'
      });
    });

    eventSource.addEventListener('hitl_required', (e) => {
      const data = JSON.parse(e.data);
      setActiveAgent('Policy Sentinel');
      fetchMission();
      setShowHitlModal(true);
      appendLog({
        agent: 'Policy Sentinel',
        text: `⚠️ HITL CHECKPOINT: Risk score ${data.riskScore}/100 exceeds autonomous safety limits. Awaiting Human-in-the-Loop approval.`,
        timestamp: new Date().toLocaleTimeString(),
        type: 'HITL_ALERT'
      });
    });

    eventSource.addEventListener('hitl_resolved', (e) => {
      const data = JSON.parse(e.data);
      setShowHitlModal(false);
      fetchMission();
      appendLog({
        agent: 'Policy Sentinel',
        text: `Operator Decision: ${data.decision}. Note: ${data.comment || 'N/A'}. Swarm ${data.decision === 'APPROVED' ? 'resumed' : 'aborted'}.`,
        timestamp: new Date().toLocaleTimeString(),
        type: data.decision === 'APPROVED' ? 'COMPLETED' : 'HITL_ALERT'
      });
    });

    eventSource.addEventListener('mission_completed', () => {
      setActiveAgent(null);
      fetchMission();
      appendLog({
        agent: 'Nexus Orchestrator',
        text: '🎉 MISSION COMPLETED: All verification gates passed. Operational state healthy.',
        timestamp: new Date().toLocaleTimeString(),
        type: 'COMPLETED'
      });
    });

    return () => {
      eventSource.close();
    };
  }, [id, fetchMission, appendLog]);

  const handleHitlDecision = async (decision, comment) => {
    await missionService.hitlAction(id, decision, comment);
    setShowHitlModal(false);
    await fetchMission();
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-400">
        <RefreshCw className="w-5 h-5 animate-spin mr-2 text-indigo-500" />
        <span>Loading Mission War-Room Telemetry...</span>
      </div>
    );
  }

  if (!mission) {
    return (
      <div className="max-w-lg mx-auto py-16 text-center space-y-4">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/30 mx-auto flex items-center justify-center text-rose-400">
          <AlertTriangle className="w-6 h-6" />
        </div>
        <h2 className="text-lg font-bold text-white">Mission Not Found</h2>
        <p className="text-xs text-slate-400">
          {errorMsg || `No mission exists with ID "${id}".`}
        </p>
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Operations Dashboard</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back button & Title Header */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center space-x-1.5 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Operations Dashboard</span>
        </Link>
        <button
          onClick={fetchMission}
          className="text-xs text-slate-400 hover:text-white flex items-center space-x-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* War Room Header Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                {mission.category.replace('_', ' ')}
              </span>
              <span className="text-xs font-mono text-slate-400">ID: {mission.id}</span>
              {mission.status === 'AWAITING_APPROVAL' && (
                <button
                  onClick={() => setShowHitlModal(true)}
                  className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-amber-500 text-black animate-bounce flex items-center space-x-1"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>ACTION REQUIRED</span>
                </button>
              )}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              {mission.title}
            </h1>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              {mission.description}
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center space-x-4 shrink-0 bg-slate-900/80 p-3 rounded-2xl border border-slate-800 font-mono text-xs">
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Risk Index</div>
              <div className={`text-base font-bold ${mission.risk_score > 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {mission.risk_score}/100
              </div>
            </div>
            <div className="h-8 w-px bg-slate-800"></div>
            <div>
              <div className="text-[10px] text-slate-400 uppercase">Status</div>
              <div className={`text-xs font-bold uppercase ${
                mission.status === 'COMPLETED'
                  ? 'text-emerald-400'
                  : mission.status === 'REJECTED' || mission.status === 'FAILED'
                  ? 'text-rose-400'
                  : mission.status === 'AWAITING_APPROVAL'
                  ? 'text-amber-400'
                  : 'text-indigo-400'
              }`}>
                {mission.status}
              </div>
            </div>
          </div>
        </div>

        {/* Executive Summary if completed or rejected */}
        {mission.result_summary && (
          <div className={`p-4 rounded-xl text-xs flex items-start space-x-3 border ${
            mission.status === 'REJECTED' || mission.status === 'FAILED'
              ? 'bg-rose-950/30 border-rose-600/40 text-rose-200'
              : 'bg-emerald-950/30 border-emerald-600/40 text-emerald-200'
          }`}>
            {mission.status === 'REJECTED' || mission.status === 'FAILED' ? (
              <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div className={`font-bold uppercase tracking-wider text-[10px] font-mono ${
                mission.status === 'REJECTED' || mission.status === 'FAILED' ? 'text-rose-300' : 'text-emerald-300'
              }`}>
                {mission.status === 'REJECTED' ? 'Mission Aborted Summary:' : 'Executive Remediation Summary:'}
              </div>
              <p className="mt-0.5 leading-relaxed">{mission.result_summary}</p>
            </div>
          </div>
        )}
      </div>

      {/* Collaborative Agent Mesh Visualizer */}
      <AgentMeshVisualizer
        activeAgent={activeAgent}
        tasks={tasks}
        missionStatus={mission.status}
      />

      {/* Two Column Layout: Plan Steps & Real-Time Event Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TaskStepTimeline tasks={tasks} />
        <LiveReasoningStream logs={logs} isLive={mission.status === 'IN_PROGRESS'} />
      </div>

      {/* Human-in-the-Loop Modal */}
      {showHitlModal && mission.status === 'AWAITING_APPROVAL' && (
        <HitlApprovalModal
          mission={mission}
          onDecision={handleHitlDecision}
          onClose={() => setShowHitlModal(false)}
        />
      )}
    </div>
  );
}
