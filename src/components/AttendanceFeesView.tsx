import React, { useState } from 'react';
import { CalendarCheck, Check, Flame, IndianRupee, Receipt, X } from 'lucide-react';
import { AcademyState, AttendanceRecord, FeeRecord, UserAccount } from '../types';
import { AcademyAvatar } from './CricketAssets';

interface AttendanceFeesViewProps {
  currentUser: UserAccount;
  state: AcademyState;
  onMarkAttendance: (
    playerId: string,
    batchId: string,
    date: string,
    status: AttendanceRecord['status']
  ) => void;
  onMarkFeePaid: (feeId: string) => void;
  onSendFeeReminder: (feeId: string) => void;
}

export function AttendanceFeesView({
  currentUser,
  state,
  onMarkAttendance,
  onMarkFeePaid,
  onSendFeeReminder,
}: AttendanceFeesViewProps) {
  const [tab, setTab] = useState<'attendance' | 'fees'>('attendance');
  const [selectedDate, setSelectedDate] = useState('2026-12-29');
  const [batchId, setBatchId] = useState(state.batches[0]?.id || 'b-1');
  const [receipt, setReceipt] = useState<FeeRecord | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const canManageAttendance = currentUser.role === 'coach' || currentUser.role === 'admin';
  const canManageFees = currentUser.role === 'admin' || currentUser.canManageFees;

  const myAttendance = state.attendance
    .filter((a) => a.playerId === currentUser.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const presentCount = myAttendance.filter((a) => a.status === 'present').length;
  const pct =
    myAttendance.length > 0 ? Math.round((presentCount / myAttendance.length) * 100) : 100;

  const batchPlayers = state.users.filter(
    (u) => u.role === 'player' && u.batchId === batchId
  );

  const visibleFees =
    currentUser.role === 'player'
      ? state.fees.filter((f) => f.playerId === currentUser.id)
      : state.fees;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        <button
          onClick={() => setTab('attendance')}
          className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
            tab === 'attendance' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
          }`}
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          Attendance & Streaks
        </button>
        <button
          onClick={() => setTab('fees')}
          className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
            tab === 'fees' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
          }`}
        >
          <IndianRupee className="w-3.5 h-3.5" />
          Academy Fees & Reminders
        </button>
      </div>

      {/* ATTENDANCE TAB */}
      {tab === 'attendance' && (
        <div className="space-y-6">
          {currentUser.role === 'player' ? (
            <>
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Attendance Rate</p>
                  <p className="font-mono text-3xl font-bold text-[#15803D] mt-1 tabular-nums">
                    {pct}%
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Current Streak</p>
                  <p className="font-mono text-3xl font-bold text-[#EA580C] mt-1 inline-flex items-center gap-1.5 tabular-nums">
                    <Flame className="w-6 h-6" />
                    {currentUser.attendanceStreak ?? 0} days
                  </p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-5">
                  <p className="text-xs text-slate-500">Sessions Attended</p>
                  <p className="font-mono text-3xl font-bold text-[#0B192C] mt-1 tabular-nums">
                    {presentCount}/{myAttendance.length}
                  </p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-6">
                <h3 className="font-display text-lg font-bold text-[#0B192C] mb-4">
                  Session Attendance History
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                  {myAttendance.map((rec) => (
                    <div
                      key={rec.id}
                      className={`p-3 rounded-lg border text-center ${
                        rec.status === 'present'
                          ? 'bg-emerald-50 border-emerald-200 text-[#15803D]'
                          : rec.status === 'excused'
                            ? 'bg-amber-50 border-amber-200 text-amber-800'
                            : 'bg-red-50 border-red-200 text-red-700'
                      }`}
                    >
                      <p className="font-mono text-xs font-semibold tabular-nums">{rec.date}</p>
                      <p className="text-xs font-bold capitalize mt-1">{rec.status}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            /* Coach / Admin Daily Attendance Sheet */
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
              <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B192C]">
                    Mark Daily Batch Attendance
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click Present, Absent, or Excused to update player records immediately.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <select
                    value={batchId}
                    onChange={(e) => setBatchId(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white"
                  >
                    {state.batches.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="divide-y divide-slate-100">
                {batchPlayers.map((pl) => {
                  const rec = state.attendance.find(
                    (a) => a.playerId === pl.id && a.date === selectedDate
                  );
                  return (
                    <div
                      key={pl.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <AcademyAvatar user={pl} size="sm" />
                        <div>
                          <p className="font-semibold text-sm text-[#0B192C]">{pl.name}</p>
                          <p className="text-xs text-slate-500">
                            {pl.academyId} · Streak: {pl.attendanceStreak ?? 0} days
                          </p>
                        </div>
                      </div>
                      {canManageAttendance && (
                        <div className="flex gap-1.5">
                          {(['present', 'absent', 'excused'] as const).map((st) => {
                            const active = rec?.status === st;
                            const style =
                              st === 'present'
                                ? active
                                  ? 'bg-[#15803D] text-white'
                                  : 'bg-emerald-50 text-[#15803D] hover:bg-emerald-100'
                                : st === 'excused'
                                  ? active
                                    ? 'bg-amber-600 text-white'
                                    : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                                  : active
                                    ? 'bg-red-600 text-white'
                                    : 'bg-red-50 text-red-700 hover:bg-red-100';
                            return (
                              <button
                                key={st}
                                onClick={() => {
                                  onMarkAttendance(pl.id, batchId, selectedDate, st);
                                  showToast(`Marked ${pl.name} as ${st}`);
                                }}
                                className={`px-3 py-1.5 rounded text-xs font-semibold capitalize cursor-pointer ${style}`}
                              >
                                {st}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* FEES TAB */}
      {tab === 'fees' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                Academy Fee Records
              </h3>
              <p className="text-xs text-slate-500">
                Demo ledger · No real payments are processed in DEMO MODE.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                <tr>
                  {currentUser.role !== 'player' && <th className="py-3 px-4">Player</th>}
                  <th className="py-3 px-4">Month / Batch</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleFees.map((f) => {
                  const pl = state.users.find((u) => u.id === f.playerId);
                  const batch = state.batches.find((b) => b.id === f.batchId);
                  return (
                    <tr key={f.id}>
                      {currentUser.role !== 'player' && (
                        <td className="py-3 px-4 font-semibold text-[#0B192C]">
                          {pl?.name || f.playerId}
                        </td>
                      )}
                      <td className="py-3 px-4">
                        <p className="font-medium text-[#0B192C]">{f.month}</p>
                        <p className="text-xs text-slate-500">{batch?.name}</p>
                      </td>
                      <td className="py-3 px-4 text-right font-mono font-bold tabular-nums">
                        ₹{f.amount.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-slate-600 tabular-nums">
                        {f.dueDate}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-xs font-semibold capitalize ${
                            f.status === 'paid'
                              ? 'text-[#15803D]'
                              : f.status === 'overdue'
                                ? 'text-red-600'
                                : 'text-[#EA580C]'
                          }`}
                        >
                          {f.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex justify-end gap-2">
                          {f.status === 'paid' ? (
                            <button
                              onClick={() => setReceipt(f)}
                              className="px-2.5 py-1.5 rounded border border-slate-200 text-xs font-semibold inline-flex items-center gap-1 hover:bg-slate-50 cursor-pointer"
                            >
                              <Receipt className="w-3.5 h-3.5" />
                              Receipt
                            </button>
                          ) : canManageFees ? (
                            <>
                              <button
                                onClick={() => {
                                  onMarkFeePaid(f.id);
                                  showToast(`Recorded demo payment for ${pl?.name}`);
                                }}
                                className="px-2.5 py-1.5 rounded bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                              >
                                Mark Paid
                              </button>
                              <button
                                onClick={() => {
                                  onSendFeeReminder(f.id);
                                  showToast(`Sent fee due reminder to ${pl?.name}`);
                                }}
                                className="px-2.5 py-1.5 rounded border border-orange-200 bg-orange-50 text-[#C2410C] text-xs font-semibold cursor-pointer"
                              >
                                Remind
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-slate-400">Due Soon</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Demo Receipt Modal */}
      {receipt && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">Fee Receipt (Demo)</h3>
              <button
                onClick={() => setReceipt(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 text-sm border-t border-b border-slate-200 py-4">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt No</span>
                <span className="font-mono font-semibold">{receipt.receiptNo || 'CMR-DEMO'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Student</span>
                <span className="font-semibold">
                  {state.users.find((u) => u.id === receipt.playerId)?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Billing Period</span>
                <span>{receipt.month}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Paid On</span>
                <span className="font-mono">{receipt.paidDate}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 font-bold">
                <span>Amount Paid</span>
                <span className="font-mono text-[#15803D]">
                  ₹{receipt.amount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-slate-500 mt-3 text-center">
              Cricket Club 360 · CMR School, Kundapally (DEMO RECORD)
            </p>
            <button
              onClick={() => window.print()}
              className="mt-4 w-full py-2 rounded-lg bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
            >
              Print Receipt
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
