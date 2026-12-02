import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Compass, Radio, Users, Activity, FileText, Database } from 'lucide-react';

export default function Sidebar() {
  const links = [
    { to: '/', label: 'Operations Dashboard', icon: LayoutDashboard },
    { to: '/studio', label: 'Mission Studio', icon: Compass, badge: 'New' },
    { to: '/agents', label: 'Agent Squad Directory', icon: Users, count: '5' },
    { to: '/telemetry', label: 'Enterprise Systems', icon: Database },
    { to: '/audit-logs', label: 'Compliance & Audit Trail', icon: FileText }
  ];

  return (
    <aside className="w-64 border-r border-slate-800 bg-[#0B0F19]/50 p-4 flex flex-col justify-between shrink-0 hidden md:flex min-h-[calc(100vh-4rem)]">
      <div className="space-y-6">
        <div>
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-400 px-3 mb-2 font-mono">
            Navigation
          </div>
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-indigo-600/15 text-indigo-300 border border-indigo-500/30 font-semibold shadow-sm shadow-indigo-500/10'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
                    }`
                  }
                >
                  <div className="flex items-center space-x-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{link.label}</span>
                  </div>
                  {link.badge && (
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                      {link.badge}
                    </span>
                  )}
                  {link.count && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 font-mono">
                      {link.count}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Live Swarm Telemetry Box */}
        <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs space-y-2">
          <div className="flex items-center justify-between text-slate-300 font-semibold text-[11px]">
            <span className="flex items-center space-x-1.5">
              <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
              <span>Swarm Mesh Health</span>
            </span>
            <span className="text-emerald-400 font-mono">99.98%</span>
          </div>
          <p className="text-[11px] text-slate-400 leading-relaxed">
            Multi-agent consensus active. Guardrail threshold set to 70/100 risk limit.
          </p>
          <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-indigo-500 h-1.5 rounded-full w-[94%]"></div>
          </div>
          <div className="flex justify-between text-[10px] text-slate-400 font-mono pt-1">
            <span>MTTR: -94.2%</span>
            <span>Latency: 4.8s</span>
          </div>
        </div>
      </div>

      {/* Footer Info */}
      <div className="pt-4 border-t border-slate-800/80 text-[11px] text-slate-400">
        <div className="font-semibold text-slate-400">NexusOps AI v1.0</div>
        <div className="text-[10px] text-slate-400">Agentic AI & Intelligent Systems</div>
      </div>
    </aside>
  );
}
