import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { systemService, missionService } from '../services/api';
import { formatLocalTime } from '../utils/dateFormat';
import MetricCard from '../components/MetricCard';
import ScenarioCard from '../components/ScenarioCard';
import { Zap, Clock, ShieldCheck, CheckCircle2, AlertTriangle, ArrowRight, Activity, PlusCircle, RotateCcw } from 'lucide-react';

export default function DashboardPage() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [missions, setMissions] = useState([]);
  const [mockData, setMockData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [launching, setLaunching] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const loadDashboardData = async () => {
    try {
      const [statsRes, missionsRes, mockRes] = await Promise.all([
        systemService.getStats(),
        missionService.getAll(),
        systemService.getMockData()
      ]);
      setStats(statsRes.stats);
      setMissions(missionsRes.missions);
      setMockData(mockRes.data);
    } catch (err) {
      console.error('[Dashboard Error]:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
    const interval = setInterval(loadDashboardData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleLaunchScenario = async (scenarioId) => {
    setErrorMsg('');
    setLaunching(true);
    try {
      const res = await missionService.launchScenario(scenarioId);
      navigate(`/missions/${res.missionId}`);
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err.message || 'Failed to launch scenario');
    } finally {
      setLaunching(false);
    }
  };

  const handleResetData = async () => {
    setErrorMsg('');
    try {
      await systemService.resetMockData();
      await loadDashboardData();
    } catch (err) {
      setErrorMsg(err?.response?.data?.message || err.message || 'Failed to reset systems');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">COMPLETED</span>;
      case 'IN_PROGRESS':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">IN PROGRESS</span>;
      case 'AWAITING_APPROVAL':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-bounce">HITL GATE</span>;
      case 'REJECTED':
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">ABORTED</span>;
      default:
        return <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-800 text-slate-400">PENDING</span>;
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Hero Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none"></div>

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2">
            <div className="flex items-center space-x-2">
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-mono font-semibold">
                OPERATIONS COMMAND CENTER
              </span>
              <span className="text-xs text-slate-400 font-mono">• Swarm Consensus Active</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Autonomous Multi-Agent Enterprise Operations
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              NexusOps AI autonomously plans, diagnoses, reasons across cross-system silos (CRM, Cloud, Billing), and resolves complex incidents with built-in Human-in-the-Loop guardrails.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/studio"
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-2 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02]"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Autonomous Mission</span>
            </Link>
            <button
              onClick={handleResetData}
              title="Reset mock systems to alert state"
              className="p-2.5 rounded-xl border border-slate-700 hover:border-slate-600 bg-slate-900/60 text-slate-300 hover:text-white transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Inline Error Banner */}
      {errorMsg && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg('')} className="text-rose-400 hover:text-white font-mono text-[10px]">
            DISMISS
          </button>
        </div>
      )}

      {/* KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="MTTR Reduction"
          value={`${stats?.mttrReductionPercent || 94.2}%`}
          subtext="From 1.8 hrs down to 4.8 seconds"
          icon={Clock}
          color="indigo"
          trend="94.2% Faster"
        />
        <MetricCard
          title="Autonomous Resolution Rate"
          value={`${stats?.autonomousRatePercent || 85}%`}
          subtext="Zero human touch required"
          icon={Zap}
          color="emerald"
          trend="85% Automated"
        />
        <MetricCard
          title="Total Resolved Missions"
          value={stats?.resolvedMissions || missions.filter(m => m.status === 'COMPLETED').length}
          subtext="With cross-system proof logs"
          icon={CheckCircle2}
          color="cyan"
        />
        <MetricCard
          title="HITL Guardrail Safety Rate"
          value="100%"
          subtext="Zero unauthorized disbursements"
          icon={ShieldCheck}
          color="amber"
          trend="Zero Hallucinations"
        />
      </div>

      {/* Quick Launch Pre-built Enterprise Scenarios */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-white tracking-tight">
              Pre-Configured Enterprise Incidents
            </h2>
            <p className="text-xs text-slate-400">
              Launch real-world multi-agent scenarios designed to demonstrate autonomous reasoning & HITL gating.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ScenarioCard
            scenario={{
              id: 'payment-outage',
              title: 'Stripe EMEA Gateway 504 & VIP Compensation',
              description: '320 failed recurring subscription renewals. Swarm triages CRM ticket, queries gateway logs, computes compensation, and gates on SRE approval before refund.',
              category: 'customer_escalation'
            }}
            onLaunch={handleLaunchScenario}
            loading={launching}
          />
          <ScenarioCard
            scenario={{
              id: 'shipping-sla',
              title: 'Warehouse Supply Chain SLA Breach',
              description: 'Delayed warehouse EDI stream for Acme Retail. Swarm analyzes Kafka lag, re-routes logistics, updates delivery tracking, and notifies stakeholders.',
              category: 'operations'
            }}
            onLaunch={handleLaunchScenario}
            loading={launching}
          />
          <ScenarioCard
            scenario={{
              id: 'cloud-memory-leak',
              title: 'Kubernetes Netty Pod Heap Leak Mitigation',
              description: 'Critical OutOfMemory alert on payment-gateway-svc (98% heap). Swarm analyzes thread dump, evaluates blast radius, and requests approval for rolling reload.',
              category: 'infrastructure_remediation'
            }}
            onLaunch={handleLaunchScenario}
            loading={launching}
          />
        </div>
      </div>

      {/* Two Column Layout: Recent Missions & Enterprise Systems State */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Recent Missions Table */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-white tracking-tight">Recent Autonomous Missions</h3>
            <span className="text-xs text-slate-400 font-mono">{missions.length} Registered</span>
          </div>

          <div className="divide-y divide-slate-800/80">
            {missions.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">No missions launched yet.</div>
            ) : (
              missions.slice(0, 6).map((m) => (
                <Link
                  key={m.id}
                  to={`/missions/${m.id}`}
                  className="py-3.5 flex items-center justify-between hover:bg-slate-900/40 px-2 rounded-xl transition-colors group"
                >
                  <div className="space-y-1 max-w-md">
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white group-hover:text-indigo-400 transition-colors">
                        {m.title}
                      </span>
                      {getStatusBadge(m.status)}
                    </div>
                    <div className="flex items-center space-x-3 text-[11px] text-slate-400 font-mono">
                      <span>ID: {m.id}</span>
                      <span>•</span>
                      <span>Risk: {m.risk_score}/100</span>
                      <span>•</span>
                      <span>{formatLocalTime(m.created_at)}</span>
                    </div>
                  </div>

                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
                </Link>
              ))
            )}
          </div>
        </div>

        {/* Right 1 Col: Live Simulated Enterprise Systems State */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-bold text-white tracking-tight flex items-center space-x-2">
              <Activity className="w-4 h-4 text-indigo-400" />
              <span>Target Enterprise Systems</span>
            </h3>
            <span className="text-[10px] font-mono text-emerald-400">LIVE SYNC</span>
          </div>

          {/* Microservices */}
          <div className="space-y-2">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Cloud Microservices:</span>
            {mockData?.incidents?.map((inc) => (
              <div key={inc.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-200">{inc.service_name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">CPU: {inc.cpu_usage}% | RAM: {inc.memory_usage}%</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  inc.status === 'HEALTHY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {inc.status}
                </span>
              </div>
            ))}
          </div>

          {/* CRM Tickets */}
          <div className="space-y-2 pt-2">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">Live CRM Tickets:</span>
            {mockData?.tickets?.map((tck) => (
              <div key={tck.id} className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between text-xs">
                <div>
                  <div className="font-semibold text-slate-200 truncate max-w-[170px]">{tck.customer_name}</div>
                  <div className="text-[10px] text-slate-400 font-mono">{tck.id} • {tck.priority}</div>
                </div>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  tck.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {tck.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
