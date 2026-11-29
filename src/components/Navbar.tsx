'use client';

import React, { useEffect, useState } from 'react';
import { Zap, Server, Shield, RefreshCw, Cpu, Activity } from 'lucide-react';

interface NavbarProps {
  onModeChanged?: (mode: 'local' | 'remote') => void;
}

export function Navbar({ onModeChanged }: NavbarProps) {
  const [executionMode, setExecutionMode] = useState<'local' | 'remote'>('remote');
  const [gatewayStatus, setGatewayStatus] = useState<any>({ connected: false, latencyMs: 0 });
  const [isSwitching, setIsSwitching] = useState(false);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/gateway/status');
      const data = await res.json();
      if (data.success) {
        setGatewayStatus(data.status);
        setExecutionMode(data.status.executionMode);
      }
    } catch (err) {
      console.error('Failed to fetch gateway status:', err);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 6000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleMode = async () => {
    const newMode = executionMode === 'remote' ? 'local' : 'remote';
    setIsSwitching(true);
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ executionMode: newMode }),
      });
      const data = await res.json();
      if (data.success) {
        setExecutionMode(newMode);
        if (onModeChanged) onModeChanged(newMode);
        fetchStatus();
      }
    } catch (err) {
      console.error('Failed to switch execution mode:', err);
    } finally {
      setIsSwitching(false);
    }
  };

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-950/60 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      <div className="flex items-center gap-4">
        {/* Execution Mode Indicator Badge */}
        <div className="flex items-center gap-2">
          {executionMode === 'remote' ? (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold shadow-sm shadow-cyan-500/10">
              <Zap className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              <span>Graftcode Remote (Hypertube RPC)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold shadow-sm shadow-amber-500/10">
              <Cpu className="w-3.5 h-3.5 text-amber-400" />
              <span>Local Monolith (In-Process)</span>
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            </div>
          )}
        </div>

        {/* Gateway Connection Status */}
        <div className="hidden md:flex items-center gap-2 text-xs font-mono">
          {gatewayStatus.connected ? (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
              Gateway: 8080 ({gatewayStatus.latencyMs}ms)
            </span>
          ) : (
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <span className="w-2 h-2 rounded-full bg-rose-400"></span>
              Gateway Offline
            </span>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        {/* Toggle Mode Button */}
        <button
          onClick={handleToggleMode}
          disabled={isSwitching}
          className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
            executionMode === 'remote'
              ? 'bg-slate-900 hover:bg-slate-800 text-slate-200 border-slate-700 hover:border-cyan-500/50'
              : 'bg-cyan-600 hover:bg-cyan-500 text-white border-cyan-500 shadow-lg shadow-cyan-600/20'
          }`}
          title="Switch topology without rewriting business logic"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isSwitching ? 'animate-spin' : ''}`} />
          <span>
            Switch to {executionMode === 'remote' ? 'Local Monolith' : 'Graftcode Remote'}
          </span>
        </button>

        {/* Project Key Indicator */}
        <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-400 px-3 py-1.5 bg-slate-900 rounded-lg border border-slate-800">
          <Shield className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-mono text-[11px] text-slate-300">Key: bhumiarora:...</span>
        </div>
      </div>
    </header>
  );
}
