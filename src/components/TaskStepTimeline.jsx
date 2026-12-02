import React, { useState } from 'react';
import { CheckCircle, Circle, Clock, ChevronDown, ChevronRight, Terminal, AlertCircle } from 'lucide-react';

export default function TaskStepTimeline({ tasks = [] }) {
  const [expandedTask, setExpandedTask] = useState(null);

  const toggleExpand = (taskId) => {
    setExpandedTask(expandedTask === taskId ? null : taskId);
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CheckCircle className="w-3 h-3" />
            <span>COMPLETED</span>
          </span>
        );
      case 'IN_PROGRESS':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 animate-pulse">
            <Clock className="w-3 h-3" />
            <span>EXECUTING</span>
          </span>
        );
      case 'AWAITING_APPROVAL':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertCircle className="w-3 h-3" />
            <span>HITL GATE</span>
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertCircle className="w-3 h-3" />
            <span>REJECTED</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-semibold bg-slate-800 text-slate-400 border border-slate-700/60">
            <Circle className="w-3 h-3" />
            <span>PENDING</span>
          </span>
        );
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 border border-slate-800">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-white tracking-tight flex items-center space-x-2">
          <Terminal className="w-4 h-4 text-indigo-400" />
          <span>Autonomous Execution Plan (DAG Steps)</span>
        </h3>
        <span className="text-xs text-slate-400 font-mono">
          {tasks.filter(t => t.status === 'COMPLETED').length} / {tasks.length} Completed
        </span>
      </div>

      <div className="space-y-3">
        {tasks.map((task, idx) => {
          const isExpanded = expandedTask === task.id;
          let toolData = null;
          let outputData = null;
          try {
            toolData = JSON.parse(task.input_payload || '{}');
          } catch (e) {}
          try {
            outputData = JSON.parse(task.output_payload || '{}');
          } catch (e) {}

          return (
            <div
              key={task.id}
              className="rounded-xl border border-slate-800/80 bg-slate-900/40 hover:bg-slate-900/70 transition-all overflow-hidden"
            >
              <div
                onClick={() => toggleExpand(task.id)}
                className="p-3.5 flex items-center justify-between cursor-pointer select-none"
              >
                <div className="flex items-center space-x-3">
                  <div className="w-6 h-6 rounded-lg bg-slate-800 flex items-center justify-center text-xs font-mono font-bold text-slate-300">
                    {task.step_order}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white">{task.title}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono">
                        {task.agent_name}
                      </span>
                    </div>
                    {task.thought_trace && (
                      <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1 italic">
                        "{task.thought_trace}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  {getStatusBadge(task.status)}
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </div>

              {/* Expandable Task Deep Dive */}
              {isExpanded && (
                <div className="px-4 pb-4 pt-1 border-t border-slate-800/60 bg-slate-950/40 space-y-2 text-xs">
                  {task.thought_trace && (
                    <div>
                      <span className="text-[10px] font-mono font-bold text-indigo-400 uppercase">Agent Thought Trace:</span>
                      <div className="mt-1 p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 font-sans leading-relaxed">
                        {task.thought_trace}
                      </div>
                    </div>
                  )}

                  {toolData && toolData.tool && (
                    <div>
                      <span className="text-[10px] font-mono font-bold text-purple-400 uppercase">Invoked Tool:</span>
                      <div className="mt-1 p-2 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] text-purple-300">
                        {toolData.tool}({JSON.stringify(toolData.params)})
                      </div>
                    </div>
                  )}

                  {outputData && (
                    <div>
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase">Execution Output / Proof:</span>
                      <pre className="mt-1 p-2.5 rounded-lg bg-slate-900 border border-slate-800 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                        {JSON.stringify(outputData, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
