'use client';

import React from 'react';
import { Zap, Cpu, ArrowRight, ShieldCheck, Layers, GitBranch } from 'lucide-react';

interface BannerProps {
  mode: 'local' | 'remote';
  onToggle?: () => void;
  latency?: number;
}

export function ExecutionModeBanner({ mode, onToggle, latency }: BannerProps) {
  const isRemote = mode === 'remote';

  return (
    <div className={`p-4 rounded-xl border transition-all ${
      isRemote
        ? 'bg-gradient-to-r from-cyan-950/40 via-slate-900/60 to-blue-950/40 border-cyan-500/30'
        : 'bg-gradient-to-r from-amber-950/40 via-slate-900/60 to-purple-950/40 border-amber-500/30'
    }`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
            isRemote
              ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-md shadow-cyan-500/10'
              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30 shadow-md shadow-amber-500/10'
          }`}>
            {isRemote ? <Zap className="w-5 h-5 animate-pulse" /> : <Cpu className="w-5 h-5" />}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold uppercase tracking-wider ${
                isRemote ? 'text-cyan-400' : 'text-amber-400'
              }`}>
                {isRemote ? 'Graftcode Remote Execution' : 'Monolithic In-Process Execution'}
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                {isRemote ? 'ws://localhost:8080/ws' : 'host=inMemory'}
              </span>
              {latency !== undefined && latency > 0 && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                  {latency}ms hop
                </span>
              )}
            </div>

            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {isRemote ? (
                <>
                  Decoupled microservice architecture: <strong className="text-white">Lending Module</strong> validates members & checks stock via <strong className="text-cyan-300">Graftcode Hypertube binary RPC</strong>. Zero REST APIs, zero boilerplate.
                </>
              ) : (
                <>
                  Monolithic baseline architecture: All modules execute in a single shared memory heap. Tightly coupled direct pointer dereferencing across domains.
                </>
              )}
            </p>
          </div>
        </div>

        {onToggle && (
          <button
            onClick={onToggle}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 transition-all ${
              isRemote
                ? 'bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 hover:border-cyan-500/40'
                : 'bg-cyan-600 hover:bg-cyan-500 text-white border border-cyan-500 shadow-md shadow-cyan-500/20'
            }`}
          >
            <span>Switch to {isRemote ? 'Local Monolith' : 'Remote Gateway'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
