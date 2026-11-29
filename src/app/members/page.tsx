'use client';

import React, { useEffect, useState } from 'react';
import {
  Users,
  Search,
  UserPlus,
  Mail,
  Phone,
  Shield,
  BookOpen,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Edit2,
  GraduationCap,
  Briefcase,
  Star,
} from 'lucide-react';

interface Member {
  id: string;
  name: string;
  email: string;
  phone: string;
  membershipType: 'Student' | 'Faculty' | 'Standard' | 'Premium';
  status: 'Active' | 'Suspended' | 'Expired';
  registeredAt: string;
  maxBooksAllowed: number;
  department?: string;
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [showRegisterModal, setShowRegisterModal] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [validatingMemberId, setValidatingMemberId] = useState<string | null>(null);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    membershipType: 'Student' as const,
    department: '',
    maxBooksAllowed: 4,
  });

  const loadMembers = async () => {
    try {
      const res = await fetch(`/api/members?q=${encodeURIComponent(search)}`);
      const data = await res.json();
      if (data.success) {
        setMembers(data.members);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, [search]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        setShowRegisterModal(false);
        setToastMessage(`Member ${data.member.name} registered successfully!`);
        setFormData({
          name: '',
          email: '',
          phone: '',
          membershipType: 'Student',
          department: '',
          maxBooksAllowed: 4,
        });
        loadMembers();
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingMember) return;
    try {
      const res = await fetch(`/api/members/${editingMember.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingMember),
      });
      const data = await res.json();
      if (data.success) {
        setEditingMember(null);
        setToastMessage(`Member ${data.member.name} updated.`);
        loadMembers();
      } else {
        alert(data.error);
      }
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleInspectValidation = async (memberId: string) => {
    setValidatingMemberId(memberId);
    try {
      const res = await fetch(`/api/members/${memberId}`);
      const data = await res.json();
      if (data.success) {
        setValidationResult(data.validation);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Faculty': return <Briefcase className="w-3.5 h-3.5 text-indigo-400" />;
      case 'Student': return <GraduationCap className="w-3.5 h-3.5 text-blue-400" />;
      case 'Premium': return <Star className="w-3.5 h-3.5 text-amber-400" />;
      default: return <Users className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-white tracking-tight">Member Registry</h1>
            <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20">
              MemberModule
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Manage library patrons, membership tiers, borrowing quotas, and remote validation status.
          </p>
        </div>

        <button
          onClick={() => setShowRegisterModal(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs shadow-lg shadow-cyan-600/20 transition-all self-start md:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          <span>Register Member</span>
        </button>
      </div>

      {toastMessage && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-300 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
          <button onClick={() => setToastMessage(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          placeholder="Search members by name, email, department, or member ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-10 pr-4 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500/60"
        />
      </div>

      {/* Members Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((member) => (
          <div
            key={member.id}
            className="bg-slate-900/70 border border-slate-800 rounded-xl p-5 flex flex-col justify-between hover:border-slate-700 transition-all space-y-4"
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-cyan-600 to-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-md shadow-cyan-500/10">
                    {member.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-semibold text-sm text-white">{member.name}</h3>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      {getTypeIcon(member.membershipType)}
                      <span className="text-xs text-slate-400">{member.membershipType}</span>
                    </div>
                  </div>
                </div>

                <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                  member.status === 'Active'
                    ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                    : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                }`}>
                  {member.status}
                </span>
              </div>

              <div className="mt-4 space-y-1.5 text-xs text-slate-300">
                <div className="flex items-center gap-2 text-slate-400">
                  <Mail className="w-3.5 h-3.5 text-slate-500" />
                  <span className="truncate">{member.email}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-400">
                  <Phone className="w-3.5 h-3.5 text-slate-500" />
                  <span>{member.phone}</span>
                </div>
                {member.department && (
                  <div className="text-[11px] text-slate-500 pt-1">
                    Dept: <span className="text-slate-400">{member.department}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs">
              <div className="text-slate-400 text-[11px] font-mono">
                Quota: <span className="text-white font-medium">{member.maxBooksAllowed} Books</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => handleInspectValidation(member.id)}
                  className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-cyan-300 text-[11px] font-medium transition-colors border border-slate-700 hover:border-cyan-500/30"
                >
                  Check Eligibility
                </button>
                <button
                  onClick={() => setEditingMember(member)}
                  className="p-1 rounded hover:bg-slate-800 text-slate-400 hover:text-white"
                  title="Edit Member"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Eligibility Inspection Modal */}
      {validationResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <h2 className="text-sm font-bold text-white">Lending Eligibility Inspection</h2>
              </div>
              <button onClick={() => setValidationResult(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-400">Member:</span>
                  <span className="font-semibold text-white">{validationResult.name}</span>
                </div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-slate-400">Borrowing Status:</span>
                  <span className={`font-semibold ${validationResult.canBorrow ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {validationResult.canBorrow ? 'ELIGIBLE TO BORROW' : 'INELIGIBLE'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400">Active Borrowed Items:</span>
                  <span className="font-mono text-cyan-400">{validationResult.activeBorrowedCount} / {validationResult.maxBooksAllowed}</span>
                </div>
              </div>

              {validationResult.rejectionReason && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-300">
                  <div className="font-semibold mb-0.5">Eligibility Issue:</div>
                  <p>{validationResult.rejectionReason}</p>
                </div>
              )}

              <p className="text-[11px] text-slate-400">
                This verification contract is invoked remotely over Graftcode Hypertube protocol by LendingModule during book issue transactions.
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setValidationResult(null)}
                className="px-4 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 text-xs font-medium"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Register Modal */}
      {showRegisterModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">Register Library Member</h2>
              <button onClick={() => setShowRegisterModal(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleRegister} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  placeholder="e.g. Elena Rostova"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  placeholder="patron@university.edu"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Phone Number</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                    placeholder="+1-555-0100"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Membership Tier</label>
                  <select
                    value={formData.membershipType}
                    onChange={(e: any) => {
                      const type = e.target.value;
                      const quotaMap: Record<string, number> = { Student: 4, Faculty: 10, Premium: 8, Standard: 3 };
                      setFormData({ ...formData, membershipType: type, maxBooksAllowed: quotaMap[type] || 4 });
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Student">Student (4 Books)</option>
                    <option value="Faculty">Faculty (10 Books)</option>
                    <option value="Premium">Premium (8 Books)</option>
                    <option value="Standard">Standard (3 Books)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Department / Organization</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-500"
                  placeholder="e.g. Computer Science & AI"
                />
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowRegisterModal(false)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-slate-300 hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium"
                >
                  Register
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Member Modal */}
      {editingMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 max-w-md w-full space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-base font-bold text-white">Edit Member Details</h2>
              <button onClick={() => setEditingMember(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Name</label>
                <input
                  type="text"
                  required
                  value={editingMember.name}
                  onChange={(e) => setEditingMember({ ...editingMember, name: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={editingMember.email}
                  onChange={(e) => setEditingMember({ ...editingMember, email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Status</label>
                  <select
                    value={editingMember.status}
                    onChange={(e: any) => setEditingMember({ ...editingMember, status: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  >
                    <option value="Active">Active</option>
                    <option value="Suspended">Suspended</option>
                    <option value="Expired">Expired</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Max Books Allowed</label>
                  <input
                    type="number"
                    min="1"
                    max="20"
                    value={editingMember.maxBooksAllowed}
                    onChange={(e) => setEditingMember({ ...editingMember, maxBooksAllowed: parseInt(e.target.value) || 1 })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-white"
                  />
                </div>
              </div>

              <div className="pt-3 flex justify-end gap-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setEditingMember(null)}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-medium"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
