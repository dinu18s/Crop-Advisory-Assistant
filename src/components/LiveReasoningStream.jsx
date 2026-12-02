import React, { useEffect, useRef } from 'react';
import { Terminal, Activity, Sparkles, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function LiveReasoningStream({ logs = [], isLive = false }) {
  const terminalEndRef = useRef(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800 mb-3">
        <div className="flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white tracking-tight uppercase font-mono">
            Live Agent Thought & Event Stream
          </h3>
        </div>
        <div className="flex items-center space-x-2">
          {isLive ? (
            <span className="flex items-center space-x-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              <span>LIVE SSE STREAM</span>
            </span>
          ) : (
            <span className="text-[10px] font-mono text-slate-400">STREAM PAUSED</span>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2.5 font-mono text-[11px] max-h-[360px] pr-2">
        {logs.length === 0 ? (
          <div className="text-slate-400 text-center py-8 italic font-sans text-xs">
            Awaiting agent swarm trigger... Events will stream here in real-time.
          </div>
        ) : (
          logs.map((log, index) => (
            <div
              key={index}
              className={`p-2.5 rounded-lg border transition-all ${
                log.type === 'HITL_ALERT'
                  ? 'bg-amber-950/40 border-amber-600/50 text-amber-200'
                  : log.type === 'TOOL_CALL'
                  ? 'bg-purple-950/30 border-purple-700/40 text-purple-200'
                  : log.type === 'COMPLETED'
                  ? 'bg-emerald-950/30 border-emerald-700/40 text-emerald-200'
                  : 'bg-slate-900/60 border-slate-800 text-slate-300'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] text-slate-400 mb-1">
                <span className="font-semibold text-indigo-400 flex items-center space-x-1">
                  <Sparkles className="w-3 h-3" />
                  <span>[{log.agent || 'Orchestrator'}]</span>
                </span>
                <span>{log.timestamp || new Date().toLocaleTimeString()}</span>
              </div>
              <div className="leading-relaxed whitespace-pre-wrap">{log.text}</div>
            </div>
          ))
        )}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}
