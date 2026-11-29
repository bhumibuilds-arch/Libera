'use client';

import React, { useEffect, useState } from 'react';
import {
  Sliders,
  Zap,
  Cpu,
  RefreshCw,
  Trash2,
  ExternalLink,
  Shield,
  Activity,
  CheckCircle2,
  XCircle,
  Clock,
  Terminal,
  Database,
  Layers,
  Filter,
} from 'lucide-react';

export default function SettingsPage() {
  const [config, setConfig] = useState<any>(null);
  const [gatewayStatus, setGatewayStatus] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [switching, setSwitching] = useState(false);
  const [logFilter, setLogFilter] = useState<'all' | 'local' | 'remote'>('all');
  const [selectedLog, setSelectedLog] = useState<any>(null);

  const loadData = async () => {
    try {
      const [cfgRes, gwRes, logsRes] = await Promise.all([
        fetch('/api/config'),
        fetch('/api/gateway/status'),
        fetch('/api/logs'),
      ]);
      const cfgData = await cfgRes.json();
      const gwData = await gwRes.json();
      const logsData = await logsRes.json();

      if (cfgData.success) setConfig(cfgData.config);
      if (gwData.success) setGatewayStatus(gwData.status);
      if (logsData.success) setLogs(logsData.logs);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 4000);
    return () => clearInterval(interval);
  }, []);

  const handleModeSwitch = async (newMode: 'local' | 'remote') => {
    setSwitching(true);
    try {
      const res = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ executionMode: newMode }),
      });
      const data = await res.json();
      if (data.success) {
        setConfig(data.config);
        loadData();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSwitching(false);
    }
  };

  const handleClearLogs = async () => {
    if (!confirm('Clear all recorded invocation logs?')) return;
    try {
      await fetch('/api/logs', { method: 'DELETE' });
      setLogs([]);
      setSelectedLog(null);
    } catch (err) {
      console.error(err);
    }
  };

  const filteredLogs = logs.filter((l) => {
    if (logFilter === 'local') return l.executionMode === 'local';
    if (logFilter === 'remote') return l.executionMode === 'remote';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-white tracking-tight">Modernization Settings &amp; Telemetry</h1>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            Control Console
          </span>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          Configure runtime topology, monitor Graftcode Gateway health, and inspect live RPC invocation traces.
        </p>
      </div>

      {/* Modernization Controls Card */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Execution Mode Switcher */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="w-5 h-5 text-cyan-400" />
              <h2 className="text-sm font-bold text-white">Execution Topology Switcher</h2>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
              Zero Logic Rewrite
            </span>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Switch between monolithic in-memory execution and distributed Graftcode microservices. The application reuses the exact same domain business logic in both topologies.
          </p>

          <div className="grid grid-cols-2 gap-3">
            {/* Local Button */}
            <button
              onClick={() => handleModeSwitch('local')}
              disabled={switching}
              className={`p-4 rounded-xl border text-left transition-all ${
                config?.executionMode === 'local'
                  ? 'bg-amber-500/15 border-amber-500/50 shadow-md shadow-amber-500/10 ring-1 ring-amber-500/30'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Cpu className={`w-5 h-5 ${config?.executionMode === 'local' ? 'text-amber-400' : 'text-slate-500'}`} />
                {config?.executionMode === 'local' && (
                  <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                )}
              </div>
              <div className="font-bold text-xs text-white">Local Execution Mode</div>
              <div className="text-[11px] text-slate-400 font-mono mt-1">host=inMemory</div>
              <div className="text-[10px] text-slate-500 mt-2">Shared heap &bull; 0 network hops</div>
            </button>

            {/* Remote Button */}
            <button
              onClick={() => handleModeSwitch('remote')}
              disabled={switching}
              className={`p-4 rounded-xl border text-left transition-all ${
                config?.executionMode === 'remote'
                  ? 'bg-cyan-500/15 border-cyan-500/50 shadow-md shadow-cyan-500/10 ring-1 ring-cyan-500/30'
                  : 'bg-slate-950 border-slate-800 hover:border-slate-700 opacity-70 hover:opacity-100'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <Zap className={`w-5 h-5 ${config?.executionMode === 'remote' ? 'text-cyan-400' : 'text-slate-500'}`} />
                {config?.executionMode === 'remote' && (
                  <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                )}
              </div>
              <div className="font-bold text-xs text-white">Graftcode Remote Mode</div>
              <div className="text-[11px] text-cyan-300 font-mono mt-1">ws://localhost:8080/ws</div>
              <div className="text-[10px] text-slate-500 mt-2">Hypertube RPC &bull; Decoupled microservices</div>
            </button>
          </div>

          <div className="p-3 bg-slate-950 rounded-lg border border-slate-800 text-xs font-mono text-slate-400">
            <span className="text-slate-500 block text-[10px] uppercase font-semibold">Active Topology String:</span>
            <div className="text-cyan-300 break-all mt-0.5">{config?.topologyString}</div>
          </div>
        </div>

        {/* Right: Gateway Node Diagnostics */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-5 h-5 text-emerald-400" />
              <h2 className="text-sm font-bold text-white">Graftcode Gateway Diagnostics</h2>
            </div>
            {gatewayStatus?.connected ? (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                Connected ({gatewayStatus.latencyMs}ms)
              </span>
            ) : (
              <span className="px-2.5 py-1 rounded text-xs font-mono bg-rose-500/20 text-rose-400 border border-rose-500/30">
                Disconnected
              </span>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Project Key:</span>
              <span className="font-mono text-indigo-400 text-[11px]">bhumiarora:eyJhbGciOi...</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Binary Protocol:</span>
              <span className="font-mono text-white">Hypertube v3.2 / v1.5</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Native Binary Host:</span>
              <span className="font-mono text-emerald-400">bin/gg.exe</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Vision Developer Portal:</span>
              <a
                href="http://localhost:8081/GV"
                target="_blank"
                rel="noreferrer"
                className="font-mono text-cyan-400 hover:underline flex items-center gap-1"
              >
                http://localhost:8081/GV
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Registered Services:</span>
              <span className="text-white">BookService, MemberService, LendingService</span>
            </div>
          </div>

          <div className="pt-2">
            <a
              href="http://localhost:8081/GV"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all hover:text-cyan-300"
            >
              <span>Launch Graftcode Vision Interface</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* Invocation Telemetry Log Viewer */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <div>
              <h2 className="text-sm font-bold text-white">Live RPC Invocation Telemetry Log</h2>
              <p className="text-[11px] text-slate-400">Audits method calls, transport mechanisms, and network latency</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter buttons */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-xs">
              <button
                onClick={() => setLogFilter('all')}
                className={`px-2.5 py-1 rounded ${logFilter === 'all' ? 'bg-cyan-600 text-white font-medium' : 'text-slate-400'}`}
              >
                All ({logs.length})
              </button>
              <button
                onClick={() => setLogFilter('remote')}
                className={`px-2.5 py-1 rounded ${logFilter === 'remote' ? 'bg-cyan-600 text-white font-medium' : 'text-slate-400'}`}
              >
                Remote
              </button>
              <button
                onClick={() => setLogFilter('local')}
                className={`px-2.5 py-1 rounded ${logFilter === 'local' ? 'bg-amber-600 text-white font-medium' : 'text-slate-400'}`}
              >
                Local
              </button>
            </div>

            <button
              onClick={handleClearLogs}
              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-rose-400 border border-slate-700 transition-colors"
              title="Clear Invocation Logs"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-slate-400 border-b border-slate-800">
                <th className="pb-2.5 font-medium">Timestamp</th>
                <th className="pb-2.5 font-medium">Target Operation</th>
                <th className="pb-2.5 font-medium">Module</th>
                <th className="pb-2.5 font-medium">Mode</th>
                <th className="pb-2.5 font-medium">Transport</th>
                <th className="pb-2.5 font-medium text-right">Latency</th>
                <th className="pb-2.5 font-medium text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-[11px]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-sans">
                    No invocation logs recorded yet. Execute loans or search operations to generate telemetry!
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 text-slate-400 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-2.5 text-white font-medium">
                      {log.operation}
                    </td>
                    <td className="py-2.5 text-cyan-300">
                      {log.module}
                    </td>
                    <td className="py-2.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                        log.executionMode === 'remote'
                          ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}>
                        {log.executionMode.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-2.5 text-slate-400 text-[10px]">
                      {log.transport}
                    </td>
                    <td className="py-2.5 text-right font-bold text-emerald-400">
                      {log.durationMs}ms
                    </td>
                    <td className="py-2.5 text-center">
                      {log.status === 'SUCCESS' ? (
                        <span className="text-emerald-400">✓ 200</span>
                      ) : (
                        <span className="text-rose-400">✕ ERR</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Detail Inspector Modal */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-lg w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h3 className="font-bold text-sm text-white">RPC Invocation Frame Inspector</h3>
              </div>
              <button onClick={() => setSelectedLog(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-2.5 font-mono text-xs">
              <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400">Operation:</span>
                <span className="text-white font-semibold">{selectedLog.operation}</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400">Execution Mode:</span>
                <span className="text-cyan-400">{selectedLog.executionMode} ({selectedLog.transport})</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-950 rounded border border-slate-800">
                <span className="text-slate-400">Duration:</span>
                <span className="text-emerald-400">{selectedLog.durationMs}ms</span>
              </div>

              {selectedLog.details && (
                <div className="p-3 bg-slate-950 rounded border border-slate-800">
                  <span className="text-slate-400 block mb-1">Details:</span>
                  <div className="text-slate-300 font-sans">{selectedLog.details}</div>
                </div>
              )}

              {selectedLog.payload && (
                <div className="p-3 bg-slate-950 rounded border border-slate-800">
                  <span className="text-slate-400 block mb-1">Payload Envelope:</span>
                  <pre className="text-[11px] text-cyan-300 overflow-x-auto">
                    {JSON.stringify(selectedLog.payload, null, 2)}
                  </pre>
                </div>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedLog(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
