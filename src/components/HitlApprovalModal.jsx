import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { ShieldAlert, CheckCircle, XCircle, X } from 'lucide-react';

export default function HitlApprovalModal({ mission, onDecision, onClose }) {
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleAction = async (decision) => {
    setError('');
    setSubmitting(true);
    try {
      await onDecision(decision, comment);
      if (decision === 'APPROVED') {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 }
        });
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Failed to submit decision.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!mission) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm transition-opacity duration-200">
      <div className="glass-panel w-full max-w-lg rounded-2xl border border-amber-500/40 p-6 shadow-2xl shadow-amber-500/10 space-y-5 relative">
        {/* Close button so operator can inspect timeline behind modal */}
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Minimize approval modal"
            className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800/70 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}

        {/* Header */}
        <div className="flex items-start space-x-3.5 pr-6">
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20">
                HITL Gate Checkpoint
              </span>
              <span className="text-xs font-mono text-slate-400">
                Risk Score: {mission.risk_score}/100
              </span>
            </div>
            <h3 className="text-base font-bold text-white mt-1">
              Human Authorization Required
            </h3>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              The Policy Sentinel Agent flagged this action as exceeding autonomous safety limits.
            </p>
          </div>
        </div>

        {/* Mission Details Preview */}
        <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2.5 text-xs">
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase">Target Mission:</span>
            <div className="font-semibold text-slate-200">{mission.title}</div>
          </div>
          <div>
            <span className="text-[10px] font-mono text-slate-400 uppercase">Blast Radius & Policy Evaluation:</span>
            <div className="text-slate-300 bg-slate-950 p-2.5 rounded-lg border border-slate-800 font-mono text-[11px] leading-relaxed">
              ⚠️ Policy rule: Actions involving financial disbursements exceeding $500 or production tier-1 pod container restarts mandate verified operator sign-off.
            </div>
          </div>
        </div>

        {/* Operator Comment Box */}
        <div>
          <label className="block text-xs font-medium text-slate-300 mb-1">
            Operator Audit Comment (Optional)
          </label>
          <input
            type="text"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="e.g. Authorized after verifying with SRE on-call lead."
            className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>

        {error && (
          <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
            {error}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center justify-end space-x-3 pt-2">
          <button
            type="button"
            onClick={() => handleAction('REJECTED')}
            disabled={submitting}
            className="px-4 py-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-semibold flex items-center space-x-1.5 transition-colors disabled:opacity-50"
          >
            <XCircle className="w-4 h-4" />
            <span>Abort & Reject</span>
          </button>

          <button
            type="button"
            onClick={() => handleAction('APPROVED')}
            disabled={submitting}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center space-x-1.5 shadow-lg shadow-emerald-600/30 transition-all disabled:opacity-50"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Authorize & Resume Swarm</span>
          </button>
        </div>
      </div>
    </div>
  );
}
