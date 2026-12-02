import React, { useState, useEffect } from 'react';
import { systemService } from '../services/api';
import { Database, Server, Ticket, CreditCard, RotateCcw } from 'lucide-react';

export default function TelemetryPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const res = await systemService.getMockData();
      setData(res.data);
    } catch (err) {
      console.error('[Telemetry Error]:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleReset = async () => {
    await systemService.resetMockData();
    await fetchData();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-400 font-mono text-xs font-semibold uppercase">
            <Database className="w-4 h-4" />
            <span>Enterprise Integration Telemetry</span>
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
            Target Connected Enterprise Systems
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Real-time mirror of the simulated enterprise databases, CRM queues, and cloud microservices queried and mutated by the Agent Swarm.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300 flex items-center space-x-1.5 transition-colors self-start"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset All Systems to Degraded State</span>
        </button>
      </div>

      {/* Cloud Microservices */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-white uppercase font-mono">
          <Server className="w-4 h-4 text-cyan-400" />
          <span>Infrastructure & Microservice Pods</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.incidents?.map((inc) => (
            <div key={inc.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs">{inc.service_name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  inc.status === 'HEALTHY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {inc.status}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                <div>CPU Usage: {inc.cpu_usage}%</div>
                <div>Memory Usage: {inc.memory_usage}%</div>
              </div>
              <div className="text-[10px] text-slate-400 font-mono bg-slate-950 p-2 rounded-lg border border-slate-800/80 truncate">
                {inc.error_log}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CRM Tickets */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-white uppercase font-mono">
          <Ticket className="w-4 h-4 text-emerald-400" />
          <span>Enterprise CRM Support Queue</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.tickets?.map((tck) => (
            <div key={tck.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs truncate max-w-[180px]">{tck.customer_name}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  tck.status === 'RESOLVED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-400'
                }`}>
                  {tck.status}
                </span>
              </div>
              <div className="text-xs text-slate-300 font-medium line-clamp-2">{tck.issue_title}</div>
              <div className="text-[10px] text-slate-400 font-mono">
                {tck.id} • Tier: {tck.tier}
              </div>
              {tck.notes && (
                <div className="text-[10px] text-indigo-300 bg-indigo-950/30 p-2 rounded-lg border border-indigo-800/30 font-mono">
                  Notes: {tck.notes}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Billing Ledger */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2 text-sm font-bold text-white uppercase font-mono">
          <CreditCard className="w-4 h-4 text-purple-400" />
          <span>Payment Gateway Disputed Ledger</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data?.billing?.map((b) => (
            <div key={b.id} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-xs">{b.id}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                  b.status === 'REFUNDED' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                }`}>
                  {b.status}
                </span>
              </div>
              <div className="text-base font-bold text-white font-mono">${b.amount.toFixed(2)} {b.currency}</div>
              <div className="text-[11px] text-slate-400 truncate">{b.customer_email}</div>
              <div className="text-[10px] text-slate-400 font-mono bg-slate-950 p-1.5 rounded border border-slate-800">
                {b.failure_reason}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
