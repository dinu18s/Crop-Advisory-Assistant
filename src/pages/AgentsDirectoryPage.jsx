import React, { useState, useEffect } from 'react';
import { agentService } from '../services/api';
import { Users, Cpu, ShieldCheck, Wrench, Sparkles, CheckCircle2 } from 'lucide-react';

export default function AgentsDirectoryPage() {
  const [agents, setAgents] = useState([]);
  const [tools, setTools] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAgents() {
      try {
        const res = await agentService.getAll();
        setAgents(res.agents || []);
        setTools(res.availableTools || []);
      } catch (err) {
        console.error('[Agents Directory Error]:', err);
      } finally {
        setLoading(false);
      }
    }
    loadAgents();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <div className="flex items-center space-x-2 text-indigo-400 font-mono text-xs font-semibold uppercase">
          <Users className="w-4 h-4" />
          <span>Swarm Architecture & Agent Directory</span>
        </div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1">
          Active Multi-Agent Operational Squad
        </h1>
        <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
          NexusOps deploys a decentralized mesh of 5 specialized autonomous agents. Each agent specializes in a distinct cognitive phase: planning, data retrieval, causal inference, governance, or API execution.
        </p>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {agents.map((agent) => (
          <div
            key={agent.id}
            className="glass-panel p-6 rounded-3xl border border-slate-800 flex flex-col justify-between hover:border-indigo-500/40 transition-all duration-200"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  {agent.role}
                </span>
                <span className="flex items-center space-x-1 text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>{agent.status}</span>
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{agent.name}</h3>
                <div className="flex items-center space-x-1.5 text-xs text-indigo-300 font-mono mt-1">
                  <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{agent.model}</span>
                </div>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed">
                {agent.description}
              </p>

              <div>
                <div className="text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5">
                  Cognitive Capabilities:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {agent.capabilities.map((cap, i) => (
                    <span
                      key={i}
                      className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[10px] text-slate-300 font-mono"
                    >
                      {cap}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80">
              <div className="text-[10px] font-mono font-bold text-slate-400 uppercase mb-1.5 flex items-center space-x-1">
                <Wrench className="w-3 h-3" />
                <span>Authorized Tools:</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {agent.tools.length === 0 ? (
                  <span className="text-[11px] text-slate-400 italic">Pure Reasoning / No External Tools</span>
                ) : (
                  agent.tools.map((t, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md bg-purple-950/30 border border-purple-800/40 text-[10px] text-purple-300 font-mono"
                    >
                      {t}
                    </span>
                  ))
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Available Tools Registry Overview */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800 space-y-4">
        <div className="flex items-center space-x-2">
          <Wrench className="w-4 h-4 text-purple-400" />
          <h2 className="text-sm font-bold text-white tracking-tight uppercase font-mono">
            Enterprise Tool Registry ({tools.length} Tools)
          </h2>
        </div>
        <p className="text-xs text-slate-400">
          Tools are sandboxed and callable by agents via structured function calling with automated safety checks.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {tools.map((tool) => (
            <div key={tool.name} className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-1">
              <div className="text-xs font-bold text-purple-300 font-mono truncate">{tool.name}</div>
              <div className="text-[11px] text-slate-400 leading-snug">{tool.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
