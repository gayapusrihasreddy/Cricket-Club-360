import React, { useState } from 'react';
import {
  Check,
  ShieldCheck,
  UserPlus,
  XCircle,
} from 'lucide-react';
import { AcademyState, AppRoute, Notice, UserAccount } from '../types';
import { AcademyAvatar } from './CricketAssets';

interface AdminDashboardProps {
  admin: UserAccount;
  state: AcademyState;
  onNavigate: (route: AppRoute) => void;
  onApproveRegistration: (regId: string) => void;
  onRejectRegistration: (regId: string) => void;
  onToggleUserPermission: (
    userId: string,
    field: 'active' | 'canModerateChat' | 'canManageFees'
  ) => void;
  onPublishNotice: (notice: {
    title: string;
    category: Notice['category'];
    content: string;
    pinned?: boolean;
  }) => void;
  onResolveReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
}

export function AdminDashboard({
  admin,
  state,
  onNavigate,
  onApproveRegistration,
  onRejectRegistration,
  onToggleUserPermission,
  onPublishNotice,
  onResolveReport,
}: AdminDashboardProps) {
  const [tab, setTab] = useState<'overview' | 'registrations' | 'permissions' | 'moderation'>('overview');
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    category: 'Academy' as Notice['category'],
    content: '',
    pinned: false,
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const totalPlayers = state.users.filter((u) => u.role === 'player').length;
  const totalCoaches = state.users.filter((u) => u.role === 'coach').length;
  const collectedFees = state.fees
    .filter((f) => f.status === 'paid')
    .reduce((sum, f) => sum + f.amount, 0);
  const pendingFees = state.fees
    .filter((f) => f.status !== 'paid')
    .reduce((sum, f) => sum + f.amount, 0);
  const pendingRegs = state.pendingRegistrations.filter((r) => r.status === 'pending');
  const openReports = state.moderationReports.filter((r) => r.status === 'open');

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Header */}
      <div className="bg-[#0B192C] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-[#EA580C] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-xs text-orange-300 font-medium">
              Academy Administrator · CMR School, Kundapally
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight mt-0.5">
              {admin.name} — Academy Control Center
            </h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('attendance')}
            className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Fee Ledger
          </button>
          <button
            onClick={() => onNavigate('notices')}
            className="px-4 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            Notices & Gallery
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Players / Coaches</p>
          <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
            {totalPlayers} / {totalCoaches}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Fees Collected</p>
          <p className="font-mono text-2xl font-bold text-[#15803D] mt-1 tabular-nums">
            ₹{collectedFees.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pending / Overdue Fees</p>
          <p className="font-mono text-2xl font-bold text-[#EA580C] mt-1 tabular-nums">
            ₹{pendingFees.toLocaleString('en-IN')}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Open Registrations / Reports</p>
          <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
            {pendingRegs.length} / {openReports.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        {([
          { id: 'overview', label: 'Announcements & Summary' },
          { id: 'registrations', label: `Registrations (${pendingRegs.length})` },
          { id: 'permissions', label: 'Users & Permissions' },
          { id: 'moderation', label: `Chat Moderation (${openReports.length})` },
        ] as const).map((item) => (
          <button
            key={item.id}
            onClick={() => setTab(item.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-white text-[#0B192C] shadow-xs'
                : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW TAB */}
      {tab === 'overview' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-lg font-bold text-[#0B192C] mb-4">
              Publish Academy Announcement
            </h3>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noticeForm.title.trim() || !noticeForm.content.trim()) return;
                onPublishNotice(noticeForm);
                setNoticeForm({ title: '', category: 'Academy', content: '', pinned: false });
                showToast('Announcement published to Notice Board!');
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Title
                </label>
                <input
                  required
                  value={noticeForm.title}
                  onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                  placeholder="e.g. Annual Sports Day Schedule"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Category
                </label>
                <select
                  value={noticeForm.category}
                  onChange={(e) =>
                    setNoticeForm({ ...noticeForm, category: e.target.value as Notice['category'] })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  <option value="Academy">Academy</option>
                  <option value="Match Update">Match Update</option>
                  <option value="Holiday">Holiday</option>
                  <option value="Tournament">Tournament</option>
                  <option value="Selection">Selection</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message
                </label>
                <textarea
                  required
                  rows={3}
                  value={noticeForm.content}
                  onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={noticeForm.pinned}
                  onChange={(e) => setNoticeForm({ ...noticeForm, pinned: e.target.checked })}
                />
                Pin announcement to top of Notice Board
              </label>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
              >
                Publish Notice
              </button>
            </form>
          </div>

          <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-lg font-bold text-[#0B192C] mb-4">
              Academy Batches Summary
            </h3>
            <div className="divide-y divide-slate-100">
              {state.batches.map((b) => {
                const coach = state.users.find((u) => u.id === b.coachId);
                const count = state.users.filter((u) => u.batchId === b.id).length;
                return (
                  <div key={b.id} className="py-3.5 first:pt-0 last:pb-0 flex justify-between gap-4">
                    <div>
                      <p className="font-semibold text-sm text-[#0B192C]">{b.name}</p>
                      <p className="text-xs text-slate-500">
                        {coach?.name} · {b.schedule} · {b.ground}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-mono text-xs font-bold text-[#15803D] tabular-nums">
                        {count}/{b.capacity}
                      </p>
                      <p className="font-mono text-xs text-slate-500 tabular-nums">
                        ₹{b.monthlyFee}/mo
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* REGISTRATIONS TAB */}
      {tab === 'registrations' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-[#15803D]" />
            <h3 className="font-display text-base font-bold text-[#0B192C]">
              Student Registration Requests
            </h3>
          </div>
          {state.pendingRegistrations.length === 0 ? (
            <p className="p-6 text-sm text-slate-500">No registrations found.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {state.pendingRegistrations.map((reg) => {
                const batch = state.batches.find((b) => b.id === reg.preferredBatchId);
                return (
                  <div
                    key={reg.id}
                    className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <p className="font-semibold text-[#0B192C]">
                        {reg.name} · Age {reg.age} · {reg.schoolGrade}
                      </p>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Role: {reg.playingRole} · Batch: {batch?.name} · Submitted {reg.submittedAt}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Guardian (Protected): {reg.guardianName} · {reg.guardianPhone}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {reg.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => {
                              onApproveRegistration(reg.id);
                              showToast(`Approved ${reg.name} and added to academy roster!`);
                            }}
                            className="px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
                          >
                            Approve & Create ID
                          </button>
                          <button
                            onClick={() => {
                              onRejectRegistration(reg.id);
                              showToast(`Declined registration for ${reg.name}`);
                            }}
                            className="px-3.5 py-2 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                          >
                            Reject
                          </button>
                        </>
                      ) : (
                        <span
                          className={`text-xs font-semibold capitalize ${
                            reg.status === 'approved' ? 'text-[#15803D]' : 'text-red-600'
                          }`}
                        >
                          {reg.status}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* PERMISSIONS TAB */}
      {tab === 'permissions' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Member</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Account Status</th>
                  <th className="py-3 px-4 font-semibold">Chat Moderation</th>
                  <th className="py-3 px-4 font-semibold">Fee Management</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {state.users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <AcademyAvatar user={u} size="sm" />
                        <div>
                          <p className="font-semibold text-[#0B192C]">{u.name}</p>
                          <p className="text-xs font-mono text-slate-500">{u.academyId}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs capitalize font-medium text-slate-700">
                      {u.role}
                    </td>
                    <td className="py-3 px-4">
                      <button
                        disabled={u.id === admin.id}
                        onClick={() => onToggleUserPermission(u.id, 'active')}
                        className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                          u.active
                            ? 'bg-emerald-50 text-[#15803D]'
                            : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {u.active ? 'Active' : 'Suspended'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        disabled={u.role === 'admin'}
                        onClick={() => onToggleUserPermission(u.id, 'canModerateChat')}
                        className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                          u.canModerateChat
                            ? 'bg-slate-900 text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.canModerateChat ? 'Allowed' : 'Restricted'}
                      </button>
                    </td>
                    <td className="py-3 px-4">
                      <button
                        disabled={u.role === 'admin'}
                        onClick={() => onToggleUserPermission(u.id, 'canManageFees')}
                        className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer disabled:opacity-50 ${
                          u.canManageFees
                            ? 'bg-orange-50 text-[#C2410C]'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {u.canManageFees ? 'Allowed' : 'View Only'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODERATION TAB */}
      {tab === 'moderation' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0B192C]">
            Community Safety & Reports
          </h3>
          {state.moderationReports.length === 0 ? (
            <p className="text-sm text-slate-500">No reports filed.</p>
          ) : (
            state.moderationReports.map((rep) => {
              const target = state.users.find((u) => u.id === rep.targetUserId);
              const reporter = state.users.find((u) => u.id === rep.reporterId);
              return (
                <div
                  key={rep.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      Reported {rep.createdAt} by {reporter?.name || 'Member'} · Status:{' '}
                      <span className="font-semibold capitalize text-[#0B192C]">
                        {rep.status}
                      </span>
                    </p>
                    <p className="font-semibold text-sm text-[#0B192C] mt-1">
                      Target: {target?.name || rep.targetUserId}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">{rep.reason}</p>
                  </div>
                  {rep.status === 'open' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => {
                          onResolveReport(rep.id, 'resolved');
                          showToast('Report marked resolved');
                        }}
                        className="px-3 py-1.5 rounded bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                      >
                        Resolve
                      </button>
                      <button
                        onClick={() => {
                          onResolveReport(rep.id, 'dismissed');
                          showToast('Report dismissed');
                        }}
                        className="px-3 py-1.5 rounded border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
