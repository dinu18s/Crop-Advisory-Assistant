import React from 'react';
import { Play, Sparkles, AlertOctagon, ShieldCheck, Clock } from 'lucide-react';

export default function ScenarioCard({ scenario, onLaunch, loading }) {
  const isHighRisk = scenario.category === 'customer_escalation' || scenario.category === 'infrastructure_remediation';

  return (
    <div className="glass-card p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between hover:border-indigo-500/40">
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
            {scenario.category.replace('_', ' ')}
          </span>
          {isHighRisk ? (
            <span className="flex items-center space-x-1 text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
              <ShieldCheck className="w-3 h-3" />
              <span>HITL Protected</span>
            </span>
          ) : (
            <span className="flex items-center space-x-1 text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
              <Sparkles className="w-3 h-3" />
              <span>100% Autonomous</span>
            </span>
          )}
        </div>

        <h4 className="text-sm font-bold text-white tracking-tight">{scenario.title}</h4>
        <p className="text-xs text-slate-300 mt-2 leading-relaxed">{scenario.description}</p>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
        <div className="flex items-center space-x-1 text-slate-400 text-[11px] font-mono">
          <Clock className="w-3.5 h-3.5" />
          <span>MTTR: ~5s</span>
        </div>

        <button
          onClick={() => onLaunch(scenario.id)}
          disabled={loading}
          className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-md shadow-indigo-600/20 transition-all disabled:opacity-50"
        >
          <Play className="w-3 h-3 fill-white" />
          <span>Launch Mission</span>
        </button>
      </div>
    </div>
  );
}
