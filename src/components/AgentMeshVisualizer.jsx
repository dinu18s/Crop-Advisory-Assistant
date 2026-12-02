import React from 'react';
import { Cpu, Database, Brain, ShieldAlert, Terminal, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

export default function AgentMeshVisualizer({ activeAgent, tasks = [], missionStatus }) {
  const agents = [
    {
      id: 'Nexus Orchestrator',
      name: 'Nexus Orchestrator',
      role: 'Planner & Decomposer',
      icon: Cpu,
      color: 'from-indigo-500 to-indigo-600',
      border: 'border-indigo-500/40',
      glow: 'shadow-indigo-500/30'
    },
    {
      id: 'DataOps Agent',
      name: 'DataOps Agent',
      role: 'Telemetry & CRM Query',
      icon: Database,
      color: 'from-emerald-500 to-teal-600',
      border: 'border-emerald-500/40',
      glow: 'shadow-emerald-500/30'
    },
    {
      id: 'Root Cause Analyst',
      name: 'Root Cause Analyst',
      role: 'Chain-of-Thought RCA',
      icon: Brain,
      color: 'from-cyan-500 to-blue-600',
      border: 'border-cyan-500/40',
      glow: 'shadow-cyan-500/30'
    },
    {
      id: 'Policy Sentinel',
      name: 'Policy Sentinel',
      role: 'Risk & HITL Gatekeeper',
      icon: ShieldAlert,
      color: 'from-amber-500 to-orange-600',
      border: 'border-amber-500/40',
      glow: 'shadow-amber-500/30'
    },
    {
      id: 'ToolRunner Agent',
      name: 'ToolRunner Agent',
      role: 'Action & API Dispatch',
      icon: Terminal,
      color: 'from-purple-500 to-fuchsia-600',
      border: 'border-purple-500/40',
      glow: 'shadow-purple-500/30'
    }
  ];

  const getAgentStatus = (agentId) => {
    const agentTask = tasks.find(t => t.agent_name === agentId);
    if (missionStatus === 'AWAITING_APPROVAL' && agentId === 'Policy Sentinel') {
      return 'GATE_HIT';
    }
    if (agentTask?.status === 'AWAITING_APPROVAL') return 'GATE_HIT';
    if (agentTask?.status === 'COMPLETED') return 'DONE';
    if (agentTask?.status === 'REJECTED') return 'REJECTED';
    if (agentTask?.status === 'IN_PROGRESS') return 'WORKING';
    if (activeAgent === agentId && missionStatus === 'IN_PROGRESS') return 'WORKING';
    return 'IDLE';
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none"></div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-indigo-400" />
            <h3 className="text-sm font-bold tracking-tight text-white uppercase font-mono">
              Live Agentic Swarm Collaboration Mesh
            </h3>
          </div>
          <div className="flex items-center space-x-2 text-xs">
            <span className="flex items-center space-x-1.5 text-slate-400">
              <span className="w-2 h-2 rounded-full bg-slate-600"></span>
              <span>Idle</span>
            </span>
            <span className="flex items-center space-x-1.5 text-indigo-300">
              <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
              <span>Thinking/Executing</span>
            </span>
            <span className="flex items-center space-x-1.5 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Verified</span>
            </span>
            <span className="flex items-center space-x-1.5 text-amber-400">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-bounce"></span>
              <span>HITL Gate</span>
            </span>
          </div>
        </div>

        {/* 5-Agent Collaborative Nodes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {agents.map((agent, idx) => {
            const status = getAgentStatus(agent.id);
            const Icon = agent.icon;
            const isWorking = status === 'WORKING';
            const isDone = status === 'DONE';
            const isGate = status === 'GATE_HIT';
            const isRejected = status === 'REJECTED';

            return (
              <div
                key={agent.id}
                className={`relative p-4 rounded-xl border transition-all duration-300 flex flex-col justify-between ${
                  isWorking
                    ? `bg-slate-900/90 ${agent.border} shadow-lg ${agent.glow} scale-[1.02] ring-2 ring-indigo-500/50`
                    : isGate
                    ? 'bg-amber-950/40 border-amber-500/60 shadow-lg shadow-amber-500/20 ring-2 ring-amber-500/60'
                    : isRejected
                    ? 'bg-rose-950/40 border-rose-500/50'
                    : isDone
                    ? 'bg-slate-900/60 border-emerald-500/30'
                    : 'bg-slate-900/40 border-slate-800 opacity-70'
                }`}
              >
                {/* Node Header */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className={`p-2.5 rounded-xl bg-gradient-to-tr ${agent.color} shadow-md`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-400">
                      NODE 0{idx + 1}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white tracking-tight">{agent.name}</h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">{agent.role}</p>
                </div>

                {/* State Tag */}
                <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono">
                  {isWorking && (
                    <span className="flex items-center space-x-1.5 text-indigo-400 font-semibold animate-pulse">
                      <Clock className="w-3.5 h-3.5" />
                      <span>REASONING...</span>
                    </span>
                  )}
                  {isGate && (
                    <span className="flex items-center space-x-1.5 text-amber-400 font-semibold animate-pulse">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>AWAITING HITL</span>
                    </span>
                  )}
                  {isDone && (
                    <span className="flex items-center space-x-1.5 text-emerald-400 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>COMPLETED</span>
                    </span>
                  )}
                  {isRejected && (
                    <span className="flex items-center space-x-1.5 text-rose-400 font-semibold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>ABORTED</span>
                    </span>
                  )}
                  {!isWorking && !isDone && !isGate && !isRejected && (
                    <span className="text-slate-400">STANDBY</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
