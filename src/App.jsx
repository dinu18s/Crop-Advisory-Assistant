import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import DashboardPage from './pages/DashboardPage';
import MissionStudioPage from './pages/MissionStudioPage';
import MissionDetailPage from './pages/MissionDetailPage';
import AgentsDirectoryPage from './pages/AgentsDirectoryPage';
import TelemetryPage from './pages/TelemetryPage';
import AuditLogsPage from './pages/AuditLogsPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { useAuth } from './context/AuthContext';

export default function App() {
  const { loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0D14] flex items-center justify-center text-slate-400 font-mono text-xs">
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-indigo-500 animate-ping"></span>
          <span>Initializing NexusOps Mesh...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0D14] flex flex-col font-sans">
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/studio" element={<MissionStudioPage />} />
            <Route path="/missions/:id" element={<MissionDetailPage />} />
            <Route path="/agents" element={<AgentsDirectoryPage />} />
            <Route path="/telemetry" element={<TelemetryPage />} />
            <Route path="/audit-logs" element={<AuditLogsPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
