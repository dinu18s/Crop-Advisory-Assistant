import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { missionService } from '../services/api';
import { Compass, Send, ShieldAlert, AlertTriangle } from 'lucide-react';

export default function MissionStudioPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('incident_resolution');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description) return;

    setErrorMsg('');
    setLoading(true);
    try {
      const res = await missionService.create({ title, description, category });
      navigate(`/missions/${res.missionId}`);
    } catch (err) {
      const apiErrs = err?.response?.data?.errors;
      if (Array.isArray(apiErrs) && apiErrs.length > 0) {
        setErrorMsg(apiErrs.map(x => `${x.field}: ${x.message}`).join(' | '));
      } else {
        setErrorMsg(err?.response?.data?.message || err.message || 'Failed to launch mission');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleTemplate = (t, d, c) => {
    setTitle(t);
    setDescription(d);
    setCategory(c);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-indigo-400 font-mono text-xs font-semibold uppercase">
          <Compass className="w-4 h-4" />
          <span>Mission Studio & Goal Dispatcher</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Launch Autonomous Multi-Agent Mission
        </h1>
        <p className="text-xs text-slate-300 mt-1">
          Describe any enterprise operational incident or goal in natural language. The Nexus Swarm decomposes the goal into a DAG, queries real systems, applies policy guardrails, and executes remediation.
        </p>
      </div>

      {/* Main Creation Form */}
      <form onSubmit={handleSubmit} className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-800 space-y-6">
        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-2">
            Mission Objective / Incident Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Audit anomalous payment gateway latency and reconcile failed customer transactions"
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-2">
              Operational Domain
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white focus:outline-none focus:border-indigo-500 font-sans"
            >
              <option value="incident_resolution">Cloud Incident Resolution</option>
              <option value="customer_escalation">Customer & Billing Escalation</option>
              <option value="infrastructure_remediation">Infrastructure & Container Remediation</option>
              <option value="operations">General Cross-System Operations</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-2">
              Autonomous Governance
            </label>
            <div className="px-4 py-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs text-slate-400 flex items-center space-x-2">
              <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Policy Sentinel auto-gates if risk &gt; 70</span>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-300 uppercase font-mono mb-2">
            Incident Context & Scope (Natural Language)
          </label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Provide relevant customer IDs, service names, error symptoms, or desired outcomes. The Orchestrator will query system databases and logs accordingly."
            className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all font-sans leading-relaxed"
          ></textarea>
        </div>

        {/* Quick Suggestion Templates */}
        <div>
          <span className="text-[11px] font-mono font-bold text-slate-400 uppercase">Quick Scenarios:</span>
          <div className="mt-2 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => handleTemplate(
                'Resolve Stripe Partner 504 Timeouts & Auto-Refund',
                'Investigate CRM ticket TCK-8092 for Stripe Enterprises EMEA. Correlate with transactional ledger, verify connection pool heap leak, and auto-disburse compensation.',
                'customer_escalation'
              )}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 text-left transition-colors"
            >
              💳 Stripe Gateway 504 & Refund
            </button>

            <button
              type="button"
              onClick={() => handleTemplate(
                'Mitigate JVM Netty Direct Memory Leak on payment-gateway-svc',
                'Microservice INC-4029 reported 98.4% memory utilization. Perform diagnostic heap inspection and execute rolling pod container reload with SRE verification.',
                'infrastructure_remediation'
              )}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 text-left transition-colors"
            >
              ☸️ Kubernetes Pod Leak & Reload
            </button>

            <button
              type="button"
              onClick={() => handleTemplate(
                'Audit Acme Retail Warehouse Supply Chain SLA Breach',
                'Diagnose ticket TCK-8095. Rebalance Kafka event partitions, sync delivery timestamps, and issue proactive SLA resolution to logistics managers.',
                'operations'
              )}
              className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 text-left transition-colors"
            >
              📦 Warehouse SLA & Logistics Sync
            </button>
          </div>
        </div>

        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center space-x-2">
            <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold flex items-center space-x-2 shadow-lg shadow-indigo-600/30 transition-all hover:scale-[1.02] disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{loading ? 'Orchestrating Swarm...' : 'Dispatch Autonomous Swarm'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
