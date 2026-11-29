'use client';

import React, { useState } from 'react';
import {
  GitCompare,
  Check,
  X,
  AlertTriangle,
  Zap,
  Cpu,
  Layers,
  ArrowRight,
  Terminal,
  ShieldAlert,
  ShieldCheck,
  Play,
  RotateCcw,
} from 'lucide-react';

export default function ModernizationComparisonPage() {
  const [monolithSimResult, setMonolithSimResult] = useState<any>(null);
  const [simulating, setSimulating] = useState(false);
  const [selectedOperation, setSelectedOperation] = useState('issueBook');

  const runMonolithSimulation = async () => {
    setSimulating(true);
    setMonolithSimResult(null);
    try {
      const res = await fetch('/api/monolith/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operation: selectedOperation,
          params: {
            memberId: 'mem-1001',
            bookId: 'book-101',
            durationDays: 14,
          },
        }),
      });
      const data = await res.json();
      setMonolithSimResult(data);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSimulating(false);
    }
  };

  const comparisonRows = [
    {
      metric: 'Integration Boilerplate (REST/DTOs)',
      monolith: 'None (shared heap)',
      traditionalMicro: 'High (~400-600 LOC per service)',
      graftcode: 'Zero (Native public methods ARE contract)',
      winner: 'graftcode',
    },
    {
      metric: 'Topology Switching (Monolith ↔ Microservices)',
      monolith: 'Impossible without major rewrite',
      traditionalMicro: 'Requires swapping SDKs/fetch handlers',
      graftcode: '1 Line Configuration Change (host=inMemory vs ws://)',
      winner: 'graftcode',
    },
    {
      metric: 'Business Logic Reuse',
      monolith: 'Locked in single process',
      traditionalMicro: 'Rewritten into controllers & route handlers',
      graftcode: '100% Identical Code Reused Across Modes',
      winner: 'graftcode',
    },
    {
      metric: 'Failure Domain Isolation',
      monolith: 'Single point of failure (shared process)',
      traditionalMicro: 'Isolated process per microservice',
      graftcode: 'Isolated processes via Gateway & Containers',
      winner: 'graftcode',
    },
    {
      metric: 'Independent Deployability',
      monolith: 'Entire application deployed as a whole',
      traditionalMicro: 'Independent deployable containers',
      graftcode: 'Independently deployable modules via gg.exe',
      winner: 'graftcode',
    },
    {
      metric: 'Communication Transport',
      monolith: 'In-Memory Object Pointers (0 network hops)',
      traditionalMicro: 'JSON over HTTP/1.1 (High serialization overhead)',
      graftcode: 'Hypertube Binary Protocol over WebSockets',
      winner: 'graftcode',
    },
    {
      metric: 'Developer AI Token Tax',
      monolith: 'Moderate (large monolithic contexts)',
      traditionalMicro: 'Very High (hundreds of DTO/controller tokens)',
      graftcode: 'Up to 80% Token Reduction (pure business logic)',
      winner: 'graftcode',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-white tracking-tight">Modernization Comparison</h1>
          <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            PS31 Track Evaluation
          </span>
        </div>
        <p className="text-sm text-slate-400 mt-1">
          Technical evaluation comparing Monolithic Baseline, Traditional REST/gRPC Microservices, and Graftcode Modernization.
        </p>
      </div>

      {/* Comparison Matrix Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-white">Architectural Evolution Matrix</h2>
          <span className="text-xs text-cyan-400 font-mono">Graftcode Hypertube vs Traditional Microservices</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                <th className="py-3 px-4 font-medium w-1/4">Evaluation Dimension</th>
                <th className="py-3 px-4 font-medium text-amber-400/90 w-1/4">Monolith Baseline</th>
                <th className="py-3 px-4 font-medium text-slate-300 w-1/4">Traditional REST Microservices</th>
                <th className="py-3 px-4 font-medium text-cyan-400 w-1/4">Graftcode Modernization</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {comparisonRows.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-800/20 transition-colors">
                  <td className="py-3 px-4 font-semibold text-slate-200">
                    {row.metric}
                  </td>
                  <td className="py-3 px-4 text-slate-400 bg-amber-950/10">
                    {row.monolith}
                  </td>
                  <td className="py-3 px-4 text-slate-400">
                    {row.traditionalMicro}
                  </td>
                  <td className="py-3 px-4 text-cyan-300 font-medium bg-cyan-950/20">
                    {row.graftcode}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Interactive Monolith Baseline Execution Simulator */}
      <div className="bg-slate-900/80 border border-amber-500/30 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold text-white">Live Monolithic Baseline Simulation</h2>
              <p className="text-[11px] text-slate-400">Execute legacy coupled code directly to verify baseline behavior</p>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-amber-500/10 text-amber-400 border border-amber-500/20">
            Legacy Heap Dispatch
          </span>
        </div>

        <p className="text-xs text-slate-300">
          This test runs <code className="text-amber-300">LegacyMonolithService</code> directly in-process to demonstrate tightly coupled memory mutations and verify the baseline architectural behavior requested in track PS31.
        </p>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedOperation}
            onChange={(e) => setSelectedOperation(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-white"
          >
            <option value="issueBook">LegacyLendingManager.issueBook (Coupled Mutation)</option>
            <option value="returnBook">LegacyLendingManager.returnBook (Restock Pointer)</option>
          </select>

          <button
            onClick={runMonolithSimulation}
            disabled={simulating}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold text-xs shadow-md transition-all"
          >
            <Play className={`w-3.5 h-3.5 ${simulating ? 'animate-spin' : ''}`} />
            <span>{simulating ? 'Running Monolith...' : 'Simulate Monolithic Call'}</span>
          </button>
        </div>

        {/* Simulation Output Receipt */}
        {monolithSimResult && (
          <div className="p-4 bg-slate-950 border border-amber-500/30 rounded-xl space-y-3 font-mono text-xs animate-in fade-in duration-300">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-amber-400 font-bold flex items-center gap-1.5">
                <Terminal className="w-4 h-4" />
                Monolith Baseline Execution Log
              </span>
              <span className="text-slate-400 text-[11px]">{monolithSimResult.receipt?.durationMs}ms</span>
            </div>

            <div className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-lg text-amber-300 text-[11px]">
              <strong className="block mb-0.5">Architectural Coupling Warning:</strong>
              {monolithSimResult.receipt?.architecturalCouplingWarning}
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1">
              <div>Transaction: <span className="text-white">{monolithSimResult.receipt?.transactionId}</span></div>
              <div>Execution Mode: <span className="text-white">{monolithSimResult.receipt?.executionMode}</span></div>
              <div>Operation: <span className="text-white">{monolithSimResult.receipt?.operation}</span></div>
              <div>Coupling: <span className="text-rose-400">{monolithSimResult.comparison?.coupling}</span></div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
