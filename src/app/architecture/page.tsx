'use client';

import React, { useState } from 'react';
import {
  Network,
  Layers,
  ArrowRight,
  ShieldAlert,
  ShieldCheck,
  Zap,
  Cpu,
  RefreshCw,
  GitBranch,
  Terminal,
  Server,
  FileCode,
} from 'lucide-react';

export default function ArchitecturePage() {
  const [selectedView, setSelectedView] = useState<'both' | 'monolith' | 'modernized'>('both');

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">System Architecture</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              PS31 Modernization
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Before-and-after architectural blueprint illustrating the transition from a tightly coupled monolith to independently deployable Graftcode microservices.
          </p>
        </div>

        {/* View Switcher */}
        <div className="flex items-center gap-1.5 p-1 bg-slate-900 border border-slate-800 rounded-lg text-xs">
          <button
            onClick={() => setSelectedView('both')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              selectedView === 'both' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Side-by-Side
          </button>
          <button
            onClick={() => setSelectedView('monolith')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              selectedView === 'monolith' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Monolith Baseline
          </button>
          <button
            onClick={() => setSelectedView('modernized')}
            className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
              selectedView === 'modernized' ? 'bg-cyan-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Graftcode Modernized
          </button>
        </div>
      </div>

      {/* Interactive Diagrams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monolith Architecture Diagram */}
        {(selectedView === 'both' || selectedView === 'monolith') && (
          <div className="bg-slate-900/80 border border-amber-500/30 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="w-5 h-5 text-amber-400" />
                <div>
                  <h2 className="text-sm font-bold text-white">Legacy Monolith Baseline</h2>
                  <p className="text-[11px] text-amber-400/80 font-mono">Tightly Coupled Shared-Heap Architecture</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                BEFORE
              </span>
            </div>

            {/* Diagram Visualization */}
            <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3 font-mono text-xs">
              <div className="p-3 bg-amber-950/20 border border-amber-500/30 rounded-lg text-center font-bold text-amber-300">
                Single Node.js Process &amp; Shared Heap Memory
              </div>

              <div className="space-y-2">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                  <div className="flex justify-between text-slate-300 font-semibold">
                    <span>LegacyLendingManager</span>
                    <span className="text-rose-400 text-[10px]">Tightly Coupled Coordinator</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-sans">
                    Directly reaches into foreign internal state without interfaces or boundary.
                  </p>
                  <div className="pt-2 text-[10px] text-rose-300 space-y-1">
                    <div>&bull; bookManager.inventory.get(id).availableCopies -= 1</div>
                    <div>&bull; memberManager.members.get(id)</div>
                  </div>
                </div>

                <div className="flex justify-center text-rose-400 font-bold text-lg animate-bounce">
                  &darr; &uarr; (Direct Memory Pointers)
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="font-semibold text-slate-300 block">LegacyBookManager</span>
                    <span className="text-[10px] text-slate-400 font-sans">Public mutable map</span>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="font-semibold text-slate-300 block">LegacyMemberManager</span>
                    <span className="text-[10px] text-slate-400 font-sans">Synchronous member table</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Architectural Weaknesses */}
            <div className="space-y-2 text-xs">
              <h3 className="font-semibold text-slate-300 text-xs uppercase tracking-wider">Documented Anti-Patterns:</h3>
              <ul className="space-y-1.5 text-slate-400">
                <li className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span><strong>Zero Failure Isolation:</strong> Memory leak or uncaught exception in lending terminates book catalog.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span><strong>No Independent Scaling:</strong> Lending transactions cannot be deployed or scaled independently from catalog queries.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  <span><strong>Zero Topology Flexibility:</strong> Modules cannot run remotely across containers or host boundaries.</span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Modernized Graftcode Architecture Diagram */}
        {(selectedView === 'both' || selectedView === 'modernized') && (
          <div className="bg-slate-900/80 border border-cyan-500/30 rounded-xl p-6 space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                <div>
                  <h2 className="text-sm font-bold text-white">Graftcode Modernized Architecture</h2>
                  <p className="text-[11px] text-cyan-400/80 font-mono">Decoupled Hypertube Binary RPC Microservices</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                AFTER
              </span>
            </div>

            {/* Modern Diagram Visualization */}
            <div className="p-4 bg-slate-950 rounded-xl border border-cyan-500/20 space-y-3 font-mono text-xs">
              <div className="p-3 bg-cyan-950/30 border border-cyan-500/40 rounded-lg text-center font-bold text-cyan-300 flex items-center justify-center gap-2">
                <Server className="w-4 h-4 text-cyan-400" />
                <span>Graftcode Gateway Node (Port 8080 / Port 8081)</span>
              </div>

              <div className="space-y-2">
                <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 space-y-1">
                  <div className="flex justify-between text-slate-300 font-semibold">
                    <span>LendingModule (Consumer)</span>
                    <span className="text-cyan-400 text-[10px]">Zero Logic Rewrite</span>
                  </div>
                  <p className="text-[11px] text-slate-400 font-sans">
                    Invokes BookModule &amp; MemberModule through configurable GraftClient.
                  </p>
                  <div className="pt-2 text-[10px] text-cyan-300 space-y-1">
                    <div>&bull; GraftClient.invoke('MemberModule', 'validateMemberForLending')</div>
                    <div>&bull; GraftClient.invoke('BookModule', 'checkAvailability')</div>
                  </div>
                </div>

                <div className="flex items-center justify-center gap-2 text-cyan-400 font-mono text-[10px] py-1">
                  <span className="px-2 py-0.5 rounded bg-cyan-500/10 border border-cyan-500/30">
                    Hypertube v3.2 Protocol (WebSocket)
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="font-semibold text-cyan-300 block">BookModule</span>
                    <span className="text-[10px] text-slate-400 font-sans">Stateless Facade</span>
                    <div className="text-[9px] text-slate-500 mt-1">checkAvailability, restock</div>
                  </div>
                  <div className="p-3 bg-slate-900 rounded-lg border border-slate-800">
                    <span className="font-semibold text-purple-300 block">MemberModule</span>
                    <span className="text-[10px] text-slate-400 font-sans">Stateless Facade</span>
                    <div className="text-[9px] text-slate-500 mt-1">validateMemberForLending</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Modernization Benefits */}
            <div className="space-y-2 text-xs">
              <h3 className="font-semibold text-slate-300 text-xs uppercase tracking-wider">Modernization Highlights:</h3>
              <ul className="space-y-1.5 text-slate-400">
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Zero REST Boilerplate:</strong> No HTTP controllers, DTO serialization layers, or manual fetch wrappers.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>100% Business Logic Reuse:</strong> Same code executes in-memory (monolith) or over network (microservices) via <code className="text-cyan-300">GraftConfig.host</code>.</span>
                </li>
                <li className="flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span><strong>Independent Deployability:</strong> Each module can be hosted as an independent container or service.</span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Code Level Comparison Box */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
          <FileCode className="w-4 h-4 text-cyan-400" />
          <h2 className="text-sm font-semibold text-white">Topology Configuration (Zero Code Change)</h2>
        </div>

        <p className="text-xs text-slate-400">
          Switching between monolithic execution and microservice remote execution requires zero rewrites to business logic. It is controlled purely by one configuration variable:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
          <div className="p-4 bg-slate-950 rounded-lg border border-amber-500/30">
            <div className="text-amber-400 font-bold mb-2">// In-Process Monolith Topology</div>
            <div className="text-slate-300">
              GraftConfig.host = &quot;inMemory&quot;;<br />
              GraftConfig.executionMode = &quot;local&quot;;<br />
              <span className="text-slate-500">// Modules run directly in-memory</span>
            </div>
          </div>

          <div className="p-4 bg-slate-950 rounded-lg border border-cyan-500/30">
            <div className="text-cyan-400 font-bold mb-2">// Remote Graftcode Gateway Topology</div>
            <div className="text-slate-300">
              GraftConfig.host = &quot;ws://localhost:8080/ws&quot;;<br />
              GraftConfig.executionMode = &quot;remote&quot;;<br />
              <span className="text-slate-500">// Modules run over Hypertube binary WS</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
