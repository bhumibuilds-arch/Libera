'use client';

import React, { useEffect, useState } from 'react';
import {
  RotateCcw,
  AlertTriangle,
  DollarSign,
  CheckCircle2,
  Clock,
  BookOpen,
  User,
  ArrowRight,
  ShieldCheck,
  CreditCard,
  Zap,
} from 'lucide-react';

export default function ReturnsPage() {
  const [loans, setLoans] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'overdue' | 'active' | 'returned'>('overdue');
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [returnReceipt, setReturnReceipt] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const loadLoans = async () => {
    try {
      const res = await fetch(`/api/loans?filter=${filter}`);
      const data = await res.json();
      if (data.success) {
        setLoans(data.loans);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLoans();
  }, [filter]);

  const handleReturn = async (loanId: string) => {
    setProcessingId(loanId);
    setReturnReceipt(null);
    try {
      const res = await fetch(`/api/loans/${loanId}/return`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        setReturnReceipt(data);
        setToastMessage(`Book returned successfully. Restocked to inventory.`);
        loadLoans();
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const handlePayFine = async (loanId: string) => {
    try {
      const res = await fetch(`/api/loans/${loanId}/pay-fine`, {
        method: 'POST',
      });
      const data = await res.json();
      if (data.success) {
        setToastMessage(`Fine marked as paid for loan ${loanId}`);
        loadLoans();
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const overdueLoans = loans.filter((l) => l.status === 'OVERDUE');
  const totalOverdueFines = overdueLoans.reduce((acc, l) => acc + (l.fineAmount || 0), 0);

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">Returns & Overdue Fines</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              LendingModule
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Process returns, assess overdue fines ($1.00/day), restock books, and manage loan settlements.
          </p>
        </div>
      </div>

      {/* Overdue Alert Banner if Fines Exist */}
      {totalOverdueFines > 0 && (
        <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-500/30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-rose-400">Overdue Alerts Detected</span>
                <span className="text-[10px] font-mono bg-rose-500/20 text-rose-300 px-1.5 py-0.5 rounded">
                  {overdueLoans.length} Overdue Items
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Total outstanding overdue fines: <strong className="text-white">${totalOverdueFines.toFixed(2)}</strong> ($1.00 per day overdue).
              </p>
            </div>
          </div>

          <button
            onClick={() => setFilter('overdue')}
            className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shrink-0"
          >
            Filter Overdue
          </button>
        </div>
      )}

      {toastMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Return Receipt Confirmation */}
      {returnReceipt && (
        <div className="p-5 bg-slate-900 border border-cyan-500/30 rounded-xl space-y-3 text-xs animate-in fade-in duration-300">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              <h3 className="font-bold text-sm text-white">Return Transaction Processed</h3>
            </div>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-slate-800 text-cyan-300">
              {returnReceipt.transport}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 font-mono text-[11px]">
            <div className="p-2.5 bg-slate-950 rounded border border-slate-800">
              <span className="text-slate-500 block">Restocked Book:</span>
              <span className="text-white font-sans font-medium">{returnReceipt.bookRestocked?.title}</span>
              <span className="text-emerald-400 block mt-0.5">Now {returnReceipt.bookRestocked?.availableCopies} copies</span>
            </div>

            <div className="p-2.5 bg-slate-950 rounded border border-slate-800">
              <span className="text-slate-500 block">Days Overdue:</span>
              <span className="text-white font-medium">{returnReceipt.daysOverdue} days</span>
            </div>

            <div className="p-2.5 bg-slate-950 rounded border border-slate-800">
              <span className="text-slate-500 block">Calculated Fine:</span>
              <span className={`font-bold ${returnReceipt.fineAmount > 0 ? 'text-amber-400' : 'text-slate-300'}`}>
                ${returnReceipt.fineAmount.toFixed(2)}
              </span>
            </div>

            <div className="p-2.5 bg-slate-950 rounded border border-slate-800">
              <span className="text-slate-500 block">Remote Restock RPC:</span>
              <span className="text-cyan-400">{returnReceipt.durationMs}ms</span>
            </div>
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        {[
          { key: 'overdue', label: 'Overdue Books' },
          { key: 'active', label: 'Active Loans' },
          { key: 'returned', label: 'Returned History' },
          { key: 'all', label: 'All Lending Records' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setFilter(tab.key as any)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              filter === tab.key
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-semibold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loans Table */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-slate-950/60 text-slate-400 border-b border-slate-800">
                <th className="py-3 px-4 font-medium">Loan ID</th>
                <th className="py-3 px-4 font-medium">Book Title</th>
                <th className="py-3 px-4 font-medium">Borrower</th>
                <th className="py-3 px-4 font-medium">Borrowed</th>
                <th className="py-3 px-4 font-medium">Due Date</th>
                <th className="py-3 px-4 font-medium">Status</th>
                <th className="py-3 px-4 font-medium text-right">Fine</th>
                <th className="py-3 px-4 font-medium text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {loans.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-500">
                    No lending records match the selected filter.
                  </td>
                </tr>
              ) : (
                loans.map((loan) => (
                  <tr key={loan.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {loan.id}
                    </td>
                    <td className="py-3 px-4 font-medium text-white max-w-[220px] truncate">
                      {loan.bookTitle}
                    </td>
                    <td className="py-3 px-4 text-slate-300">{loan.memberName}</td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {new Date(loan.borrowedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4 font-mono text-[11px] text-slate-400">
                      {new Date(loan.dueDate).toLocaleDateString()}
                    </td>
                    <td className="py-3 px-4">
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
                    <td className="py-3 px-4 text-right font-mono">
                      {loan.fineAmount > 0 ? (
                        <div className="flex flex-col items-end">
                          <span className={loan.finePaid ? 'text-emerald-400 line-through' : 'text-amber-400 font-bold'}>
                            ${loan.fineAmount.toFixed(2)}
                          </span>
                          {loan.finePaid && (
                            <span className="text-[9px] text-emerald-400 font-sans">Paid</span>
                          )}
                        </div>
                      ) : (
                        <span className="text-slate-500">$0.00</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {loan.status !== 'RETURNED' && (
                          <button
                            onClick={() => handleReturn(loan.id)}
                            disabled={processingId === loan.id}
                            className="px-2.5 py-1 rounded bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-medium transition-all shadow-sm"
                          >
                            {processingId === loan.id ? 'Returning...' : 'Return Book'}
                          </button>
                        )}
                        {loan.fineAmount > 0 && !loan.finePaid && (
                          <button
                            onClick={() => handlePayFine(loan.id)}
                            className="px-2 py-1 rounded bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 border border-amber-500/30 text-[11px] font-medium transition-all"
                            title="Settle Outstanding Fine"
                          >
                            Pay Fine
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
