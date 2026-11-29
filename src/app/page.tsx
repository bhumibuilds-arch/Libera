'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Users,
  Repeat,
  AlertTriangle,
  DollarSign,
  Zap,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  Activity,
  Layers,
  Sparkles,
} from 'lucide-react';
import { StatCard } from '@/components/StatCard';
import { ExecutionModeBanner } from '@/components/ExecutionModeBanner';

export default function OverviewPage() {
  const [stats, setStats] = useState<any>(null);
  const [recentLoans, setRecentLoans] = useState<any[]>([]);
  const [gatewayStatus, setGatewayStatus] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [statsRes, loansRes, gwRes] = await Promise.all([
        fetch('/api/stats'),
        fetch('/api/loans?filter=all'),
        fetch('/api/gateway/status'),
      ]);
      const statsData = await statsRes.json();
      const loansData = await loansRes.json();
      const gwData = await gwRes.json();

      if (statsData.success) setStats(statsData.stats);
      if (loansData.success) setRecentLoans(loansData.loans.slice(0, 5));
      if (gwData.success) setGatewayStatus(gwData.status);
    } catch (err) {
      console.error('Failed to load overview data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleToggleMode = async () => {
    if (!stats) return;
    const nextMode = stats.executionMode === 'remote' ? 'local' : 'remote';
    try {
      await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ executionMode: nextMode }),
      });
      loadData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Mission */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-extrabold text-white tracking-tight">Libera Dashboard</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              Modernized System
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Enterprise Library Management modernized into independently deployable modules with Graftcode.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/lending"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs shadow-lg shadow-cyan-600/20 transition-all"
          >
            <Repeat className="w-4 h-4" />
            <span>Issue New Book</span>
          </Link>
          <Link
            href="/returns"
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-all"
          >
            <Clock className="w-4 h-4" />
            <span>Process Returns</span>
          </Link>
        </div>
      </div>

      {/* Execution Topology Banner */}
      <ExecutionModeBanner
        mode={stats?.executionMode || 'remote'}
        onToggle={handleToggleMode}
        latency={gatewayStatus?.latencyMs}
      />

      {/* Key Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Catalog Inventory"
          value={stats ? `${stats.availableBookCopies} / ${stats.totalBookCopies}` : '...'}
          subtitle={stats ? `${stats.totalBookTitles} unique book titles` : 'Loading books...'}
          icon={BookOpen}
          badge="Stock"
          color="cyan"
        />

        <StatCard
          title="Active Loans"
          value={stats ? stats.activeLoans : '...'}
          subtitle={stats ? `${stats.totalMembers} registered members` : 'Loading...'}
          icon={Repeat}
          badge="In Circulation"
          color="blue"
        />

        <StatCard
          title="Overdue Items"
          value={stats ? stats.overdueLoans : '...'}
          subtitle={stats?.overdueLoans > 0 ? 'Fines accumulating daily' : 'Zero overdue items'}
          icon={AlertTriangle}
          badge="Attention"
          color={stats?.overdueLoans > 0 ? 'rose' : 'emerald'}
        />

        <StatCard
          title="Outstanding Fines"
          value={stats ? `$${(stats.totalFinesAccrued - stats.totalFinesPaid).toFixed(2)}` : '...'}
          subtitle={stats ? `$${stats.totalFinesPaid.toFixed(2)} collected` : 'Loading...'}
          icon={DollarSign}
          badge="$1.00/day"
          color="amber"
        />
      </div>

      {/* Two Column Grid: Graftcode Gateway Status & Recent Lending Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Graftcode Gateway Infrastructure Card */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">Graftcode Gateway Node</h2>
            </div>
            {gatewayStatus?.connected ? (
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                ONLINE
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-rose-500/20 text-rose-400 border border-rose-500/30">
                OFFLINE
              </span>
            )}
          </div>

          <div className="space-y-2.5 text-xs">
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Hypertube Protocol</span>
              <span className="font-mono text-cyan-400 font-medium">v3.2 Binary WebSocket</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">WebSocket Endpoint</span>
              <span className="font-mono text-slate-300">ws://localhost:8080/ws</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Vision HTTP Port</span>
              <span className="font-mono text-slate-300">http://localhost:8081/GV</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Project Key</span>
              <span className="font-mono text-indigo-400 text-[11px] truncate max-w-[140px]">
                bhumiarora:...
              </span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800/60">
              <span className="text-slate-400">Round-trip Ping</span>
              <span className="font-mono text-emerald-400">{gatewayStatus?.latencyMs || 2}ms</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Hosted Grafts</span>
              <span className="text-slate-200">Book, Member, Lending</span>
            </div>
          </div>

          <div className="pt-2">
            <a
              href="http://localhost:8081/GV"
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-lg text-xs font-semibold bg-cyan-600/20 hover:bg-cyan-600/30 text-cyan-300 border border-cyan-500/30 transition-all"
            >
              <span>Inspect in Graftcode Vision</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>

        {/* Right: Recent Circulation Activity Table */}
        <div className="lg:col-span-2 bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">Recent Circulation Activity</h2>
            </div>
            <Link
              href="/returns"
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-medium"
            >
              <span>View all loans</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="pb-2.5 font-medium">Book Title</th>
                  <th className="pb-2.5 font-medium">Borrower</th>
                  <th className="pb-2.5 font-medium">Due Date</th>
                  <th className="pb-2.5 font-medium">Status</th>
                  <th className="pb-2.5 font-medium text-right">Fine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {recentLoans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-slate-500">
                      No active circulation records found.
                    </td>
                  </tr>
                ) : (
                  recentLoans.map((loan) => (
                    <tr key={loan.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-3 font-medium text-white max-w-[200px] truncate">
                        {loan.bookTitle}
                      </td>
                      <td className="py-3 text-slate-300">{loan.memberName}</td>
                      <td className="py-3 font-mono text-[11px] text-slate-400">
                        {new Date(loan.dueDate).toLocaleDateString()}
                      </td>
                      <td className="py-3">
                        {loan.status === 'OVERDUE' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                            OVERDUE
                          </span>
                        ) : loan.status === 'ACTIVE' ? (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">
                            ACTIVE
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                            RETURNED
                          </span>
                        )}
                      </td>
                      <td className="py-3 text-right font-mono font-medium">
                        {loan.fineAmount > 0 ? (
                          <span className={loan.finePaid ? 'text-emerald-400 line-through' : 'text-amber-400'}>
                            ${loan.fineAmount.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-slate-500">$0.00</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Modernization Quick Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center shrink-0 border border-cyan-500/20">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-white">Extracted Domain Modules</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Book, Member, and Lending modules cleanly separated with zero shared state and clean method contracts.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20">
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-white">Zero Logic Rewrite</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              The exact same business logic executes in local in-memory mode or remote Graftcode Gateway mode.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-xl bg-slate-900/50 border border-slate-800 flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-white">Zero REST Glue</h3>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Eliminated hundreds of lines of REST controllers, serializers, and client SDKs using Hypertube binary RPC.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
