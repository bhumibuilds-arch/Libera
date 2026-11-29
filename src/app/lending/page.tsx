'use client';

import React, { useEffect, useState } from 'react';
import {
  Repeat,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Cpu,
  Clock,
  User,
  BookOpen,
  Calendar,
  Layers,
  ArrowRight,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { ExecutionModeBanner } from '@/components/ExecutionModeBanner';

export default function LendingPage() {
  const [books, setBooks] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [activeLoans, setActiveLoans] = useState<any[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [durationDays, setDurationDays] = useState(14);
  const [loading, setLoading] = useState(true);
  const [issuing, setIssuing] = useState(false);
  const [lastReceipt, setLastReceipt] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [executionMode, setExecutionMode] = useState<'local' | 'remote'>('remote');

  // Member pre-validation preview
  const [memberValidation, setMemberValidation] = useState<any>(null);

  const loadData = async () => {
    try {
      const [bRes, mRes, lRes, cRes] = await Promise.all([
        fetch('/api/books'),
        fetch('/api/members'),
        fetch('/api/loans?filter=active'),
        fetch('/api/config'),
      ]);
      const bData = await bRes.json();
      const mData = await mRes.json();
      const lData = await lRes.json();
      const cData = await cRes.json();

      if (bData.success) setBooks(bData.books);
      if (mData.success) {
        setMembers(mData.members);
        if (mData.members.length > 0 && !selectedMemberId) {
          setSelectedMemberId(mData.members[0].id);
        }
      }
      if (lData.success) setActiveLoans(lData.loans);
      if (cData.success) setExecutionMode(cData.config.executionMode);
      if (bData.books?.length > 0 && !selectedBookId) {
        const available = bData.books.find((b: any) => b.availableCopies > 0);
        if (available) setSelectedBookId(available.id);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // When selected member changes, validate eligibility in background
  useEffect(() => {
    if (!selectedMemberId) return;
    fetch(`/api/members/${selectedMemberId}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setMemberValidation(data.validation);
      })
      .catch(console.error);
  }, [selectedMemberId]);

  const handleIssueBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMemberId || !selectedBookId) return;

    setIssuing(true);
    setErrorMsg(null);
    setLastReceipt(null);

    try {
      const res = await fetch('/api/loans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: selectedMemberId,
          bookId: selectedBookId,
          durationDays,
        }),
      });

      const data = await res.json();
      if (data.success) {
        setLastReceipt(data);
        loadData();
      } else {
        setErrorMsg(data.error);
      }
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIssuing(false);
    }
  };

  const selectedBook = books.find((b) => b.id === selectedBookId);
  const selectedMember = members.find((m) => m.id === selectedMemberId);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">Issue Books (Lending Module)</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              LendingModule
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Validates member eligibility and stock availability across modules using configurable local or Graftcode remote RPC.
          </p>
        </div>
      </div>

      {/* Execution Topology Banner */}
      <ExecutionModeBanner
        mode={executionMode}
        onToggle={async () => {
          const next = executionMode === 'remote' ? 'local' : 'remote';
          await fetch('/api/config', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ executionMode: next }),
          });
          setExecutionMode(next);
        }}
      />

      {/* Main Grid: Issue Form + Active Loans */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Issue Book Form (5 cols) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Repeat className="w-4 h-4 text-cyan-400" />
              <h2 className="text-sm font-semibold text-white">Issue Loan Transaction</h2>
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              Transport: <strong className="text-cyan-300">{executionMode === 'remote' ? 'Hypertube WS' : 'In-Process'}</strong>
            </span>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-xs text-rose-300 flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold">Transaction Rejected:</span>
                <p className="mt-0.5 text-rose-300/90">{errorMsg}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleIssueBook} className="space-y-4 text-xs">
            {/* Member Selection */}
            <div>
              <label className="block text-slate-300 font-medium mb-1.5 flex items-center justify-between">
                <span>Select Member / Patron *</span>
                {memberValidation && (
                  <span className={`text-[10px] font-semibold ${memberValidation.canBorrow ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {memberValidation.canBorrow ? '✓ Eligible' : '✕ Ineligible'}
                  </span>
                )}
              </label>
              <select
                value={selectedMemberId}
                onChange={(e) => setSelectedMemberId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
              >
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.membershipType} &bull; {m.email})
                  </option>
                ))}
              </select>

              {memberValidation && !memberValidation.canBorrow && (
                <p className="text-[11px] text-rose-400 mt-1.5 bg-rose-500/10 p-2 rounded border border-rose-500/20">
                  {memberValidation.rejectionReason}
                </p>
              )}
            </div>

            {/* Book Selection */}
            <div>
              <label className="block text-slate-300 font-medium mb-1.5 flex items-center justify-between">
                <span>Select Book to Borrow *</span>
                {selectedBook && (
                  <span className={`text-[10px] font-semibold ${selectedBook.availableCopies > 0 ? 'text-cyan-400' : 'text-rose-400'}`}>
                    {selectedBook.availableCopies} Copies Available
                  </span>
                )}
              </label>
              <select
                value={selectedBookId}
                onChange={(e) => setSelectedBookId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-cyan-500 font-sans"
              >
                {books.map((b) => (
                  <option key={b.id} value={b.id} disabled={b.availableCopies <= 0}>
                    {b.title} — {b.availableCopies > 0 ? `${b.availableCopies} available` : 'OUT OF STOCK'}
                  </option>
                ))}
              </select>
            </div>

            {/* Duration */}
            <div>
              <label className="block text-slate-300 font-medium mb-1.5">Loan Duration</label>
              <div className="grid grid-cols-4 gap-2">
                {[7, 14, 21, 30].map((days) => (
                  <button
                    key={days}
                    type="button"
                    onClick={() => setDurationDays(days)}
                    className={`py-2 rounded-lg text-xs font-mono font-medium border transition-all ${
                      durationDays === days
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40 shadow-sm'
                        : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
                    }`}
                  >
                    {days} Days
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={issuing || (memberValidation && !memberValidation.canBorrow) || (selectedBook && selectedBook.availableCopies <= 0)}
              className="w-full py-2.5 px-4 rounded-lg bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold text-xs shadow-lg shadow-cyan-600/20 transition-all flex items-center justify-center gap-2"
            >
              <Repeat className={`w-4 h-4 ${issuing ? 'animate-spin' : ''}`} />
              <span>{issuing ? 'Executing RPC...' : 'Issue Book Now'}</span>
            </button>
          </form>

          {/* Invocation Telemetry Receipt */}
          {lastReceipt && (
            <div className="p-4 bg-slate-950 border border-cyan-500/30 rounded-xl space-y-2.5 text-xs animate-in fade-in duration-300">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="font-semibold text-cyan-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Loan Issued Successfully
                </span>
                <span className="font-mono text-[10px] bg-slate-900 px-2 py-0.5 rounded text-slate-300">
                  {lastReceipt.transport}
                </span>
              </div>

              <div className="space-y-1 font-mono text-[11px]">
                <div className="flex justify-between text-slate-400">
                  <span>Loan ID:</span>
                  <span className="text-white">{lastReceipt.loan.id}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Member Validation RPC:</span>
                  <span className="text-cyan-300">{lastReceipt.telemetry?.memberValidationMs}ms</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Stock Check RPC:</span>
                  <span className="text-cyan-300">{lastReceipt.telemetry?.bookAvailabilityCheckMs}ms</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Stock Decrement RPC:</span>
                  <span className="text-cyan-300">{lastReceipt.telemetry?.bookRecordUpdateMs}ms</span>
                </div>
                <div className="flex justify-between text-slate-300 pt-1 border-t border-slate-800 font-semibold">
                  <span>Total End-to-End Latency:</span>
                  <span className="text-emerald-400">{lastReceipt.telemetry?.totalDurationMs}ms</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Active Loans Table (7 cols) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <h2 className="text-sm font-semibold text-white">Active Loans ({activeLoans.length})</h2>
            </div>
            <span className="text-xs text-slate-400">Currently in circulation</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-slate-400 border-b border-slate-800">
                  <th className="pb-2.5 font-medium">Book Title</th>
                  <th className="pb-2.5 font-medium">Borrower</th>
                  <th className="pb-2.5 font-medium">Due Date</th>
                  <th className="pb-2.5 font-medium text-right">Days Left</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {activeLoans.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-slate-500">
                      No active loans currently. Issue one using the form on the left!
                    </td>
                  </tr>
                ) : (
                  activeLoans.map((loan) => {
                    const diffDays = Math.ceil((new Date(loan.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                    return (
                      <tr key={loan.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="py-3 font-medium text-white max-w-[220px] truncate">
                          {loan.bookTitle}
                        </td>
                        <td className="py-3 text-slate-300">{loan.memberName}</td>
                        <td className="py-3 font-mono text-[11px] text-slate-400">
                          {new Date(loan.dueDate).toLocaleDateString()}
                        </td>
                        <td className="py-3 text-right">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                            diffDays <= 2
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                              : 'bg-slate-800 text-slate-300'
                          }`}>
                            {diffDays > 0 ? `${diffDays} days left` : 'Due today'}
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
