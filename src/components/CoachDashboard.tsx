import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  MessageSquarePlus,
  Plus,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import {
  AcademyState,
  AppRoute,
  BadgeId,
  CoachFeedback,
  PlayingRole,
  UserAccount,
} from '../types';
import { AcademyAvatar } from './CricketAssets';

interface CoachDashboardProps {
  coach: UserAccount;
  state: AcademyState;
  onNavigate: (route: AppRoute) => void;
  onAssignPlayerBatchTeam: (playerId: string, batchId: string, teamId: string) => void;
  onCreateBatch: (batch: {
    name: string;
    ageGroup: string;
    schedule: string;
    days: string[];
    ground: string;
    monthlyFee: number;
    capacity: number;
  }) => void;
  onGiveFeedback: (payload: {
    playerId: string;
    category: CoachFeedback['category'];
    message: string;
    rating: number;
  }) => void;
  onAwardBadge: (playerId: string, badgeId: BadgeId) => void;
  onRecordPerformance: (
    playerId: string,
    delta: { runs: number; wickets: number; catches: number; isMotm: boolean }
  ) => void;
  onSetSelectionStatus: (
    matchId: string,
    playerId: string,
    status: 'selected' | 'not-selected'
  ) => void;
  onSetPlayerOfTheWeek: (playerId: string, headline: string, coachMessage: string) => void;
}

export function CoachDashboard({
  coach,
  state,
  onNavigate,
  onAssignPlayerBatchTeam,
  onCreateBatch,
  onGiveFeedback,
  onAwardBadge,
  onRecordPerformance,
  onSetSelectionStatus,
  onSetPlayerOfTheWeek,
}: CoachDashboardProps) {
  const [search, setSearch] = useState('');
  const [batchFilter, setBatchFilter] = useState('all');
  const [roleFilter, setRoleFilter] = useState<'all' | PlayingRole>('all');
  const [activeTab, setActiveTab] = useState<'players' | 'batches' | 'trials' | 'potw'>('players');

  const [selectedPlayer, setSelectedPlayer] = useState<UserAccount | null>(null);
  const [actionMode, setActionMode] = useState<'feedback' | 'badge' | 'stats' | null>(null);
  const [feedbackForm, setFeedbackForm] = useState({
    category: 'Batting' as CoachFeedback['category'],
    message: '',
    rating: 5,
  });
  const [badgeChoice, setBadgeChoice] = useState<BadgeId>('rising-star');
  const [statsDelta, setStatsDelta] = useState({
    runs: 0,
    wickets: 0,
    catches: 0,
    isMotm: false,
  });
  const [showNewBatch, setShowNewBatch] = useState(false);
  const [batchForm, setBatchForm] = useState({
    name: '',
    ageGroup: '13–15 yrs',
    schedule: '5:00 PM – 6:30 PM',
    ground: 'Practice Nets 2–3',
    monthlyFee: 2200,
    capacity: 20,
  });
  const [potwForm, setPotwForm] = useState({
    playerId: state.playerOfTheWeek.playerId,
    headline: state.playerOfTheWeek.headline,
    coachMessage: state.playerOfTheWeek.coachMessage,
  });
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const players = useMemo(() => {
    return state.users
      .filter((u) => u.role === 'player')
      .filter((u) => (batchFilter === 'all' ? true : u.batchId === batchFilter))
      .filter((u) => (roleFilter === 'all' ? true : u.playingRole === roleFilter))
      .filter((u) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          u.name.toLowerCase().includes(q) ||
          u.academyId.toLowerCase().includes(q) ||
          (u.playingRole || '').toLowerCase().includes(q)
        );
      });
  }, [state.users, search, batchFilter, roleFilter]);

  const upcomingMatchesWithApplicants = state.matches.filter(
    (m) => m.status === 'upcoming' && m.applications.length > 0
  );
  const pendingFeesCount = state.fees.filter((f) => f.status !== 'paid').length;
  const openTrialsCount = upcomingMatchesWithApplicants.reduce(
    (sum, m) => sum + m.applications.filter((a) => a.status === 'applied').length,
    0
  );

  const handleFeedbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer || !feedbackForm.message.trim()) return;
    onGiveFeedback({
      playerId: selectedPlayer.id,
      ...feedbackForm,
    });
    showToast(`Feedback sent to ${selectedPlayer.name}`);
    setFeedbackForm({ category: 'Batting', message: '', rating: 5 });
    setActionMode(null);
    setSelectedPlayer(null);
  };

  const handleBadgeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;
    onAwardBadge(selectedPlayer.id, badgeChoice);
    showToast(`Badge awarded to ${selectedPlayer.name}`);
    setActionMode(null);
    setSelectedPlayer(null);
  };

  const handleStatsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlayer) return;
    onRecordPerformance(selectedPlayer.id, statsDelta);
    showToast(`Updated match stats for ${selectedPlayer.name}`);
    setStatsDelta({ runs: 0, wickets: 0, catches: 0, isMotm: false });
    setActionMode(null);
    setSelectedPlayer(null);
  };

  const handleNewBatchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!batchForm.name.trim()) return;
    onCreateBatch({
      ...batchForm,
      days: ['Mon', 'Wed', 'Fri', 'Sat'],
    });
    showToast(`Created batch: ${batchForm.name}`);
    setBatchForm({
      name: '',
      ageGroup: '13–15 yrs',
      schedule: '5:00 PM – 6:30 PM',
      ground: 'Practice Nets 2–3',
      monthlyFee: 2200,
      capacity: 20,
    });
    setShowNewBatch(false);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Coach Welcome Banner */}
      <div className="bg-[#0B192C] text-white rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AcademyAvatar user={coach} size="lg" className="ring-2 ring-orange-400/60" />
          <div>
            <p className="text-xs text-orange-300 font-medium">
              {coach.specialization} · {coach.certification}
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight mt-0.5">
              Welcome back, {coach.name}
            </h2>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => onNavigate('attendance')}
            className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Mark Attendance
          </button>
          <button
            onClick={() => onNavigate('matches')}
            className="px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
          >
            Announce Match
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Registered Students</p>
          <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
            {state.users.filter((u) => u.role === 'player').length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Active Batches</p>
          <p className="font-mono text-2xl font-bold text-[#15803D] mt-1 tabular-nums">
            {state.batches.length}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Pending Trial Applications</p>
          <p className="font-mono text-2xl font-bold text-[#EA580C] mt-1 tabular-nums">
            {openTrialsCount}
          </p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Open Fee Records</p>
          <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
            {pendingFeesCount}
          </p>
        </div>
      </div>

      {/* Segmented Workspace Tabs */}
      <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
        {([
          { id: 'players', label: 'Players Roster' },
          { id: 'batches', label: 'Batches & Timings' },
          { id: 'trials', label: `Selection Trials (${openTrialsCount})` },
          { id: 'potw', label: 'Player of the Week' },
        ] as const).map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-white text-[#0B192C] shadow-xs'
                : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* PLAYERS ROSTER */}
      {activeTab === 'players' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search player name, ID, or role..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                value={batchFilter}
                onChange={(e) => setBatchFilter(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white"
              >
                <option value="all">All Batches</option>
                {state.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | PlayingRole)}
                className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white"
              >
                <option value="all">All Roles</option>
                <option value="Batter">Batter</option>
                <option value="Bowler">Bowler</option>
                <option value="All-rounder">All-rounder</option>
                <option value="Wicketkeeper">Wicketkeeper</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4 font-semibold">Player</th>
                  <th className="py-3 px-4 font-semibold">Role</th>
                  <th className="py-3 px-4 font-semibold">Batch & Team</th>
                  <th className="py-3 px-4 font-semibold text-right">Runs / Wkts</th>
                  <th className="py-3 px-4 font-semibold text-right">Badges</th>
                  <th className="py-3 px-4 font-semibold text-right">Coach Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {players.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <AcademyAvatar user={p} size="sm" />
                        <div>
                          <p className="font-semibold text-[#0B192C]">{p.name}</p>
                          <p className="text-xs font-mono text-slate-500">
                            {p.academyId} · Age {p.age}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-700">{p.playingRole}</td>
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        <select
                          aria-label={`Batch for ${p.name}`}
                          value={p.batchId || ''}
                          onChange={(e) =>
                            onAssignPlayerBatchTeam(p.id, e.target.value, p.teamId || '')
                          }
                          className="text-xs border border-slate-200 rounded px-2 py-1 bg-white"
                        >
                          {state.batches.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        <select
                          aria-label={`Team for ${p.name}`}
                          value={p.teamId || ''}
                          onChange={(e) =>
                            onAssignPlayerBatchTeam(p.id, p.batchId || '', e.target.value)
                          }
                          className="text-xs border border-slate-200 rounded px-2 py-1 bg-white text-slate-600"
                        >
                          {state.teams.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      <span className="font-bold text-[#0B192C]">{p.stats?.runs ?? 0}</span>
                      <span className="text-slate-400"> / </span>
                      <span className="font-bold text-[#15803D]">{p.stats?.wickets ?? 0}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {(p.earnedBadges || []).length}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setSelectedPlayer(p);
                            setActionMode('stats');
                          }}
                          className="px-2.5 py-1.5 rounded text-xs font-semibold border border-slate-200 hover:border-[#0B192C] text-[#0B192C] cursor-pointer whitespace-nowrap"
                        >
                          + Stats
                        </button>
                        <button
                          onClick={() => {
                            setSelectedPlayer(p);
                            setActionMode('feedback');
                          }}
                          className="px-2.5 py-1.5 rounded text-xs font-semibold border border-emerald-200 bg-emerald-50 text-[#15803D] hover:bg-emerald-100 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <MessageSquarePlus className="w-3.5 h-3.5" />
                          Feedback
                        </button>
                        <button
                          onClick={() => {
                            setSelectedPlayer(p);
                            setActionMode('badge');
                          }}
                          className="px-2.5 py-1.5 rounded text-xs font-semibold border border-orange-200 bg-orange-50 text-[#C2410C] hover:bg-orange-100 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Award className="w-3.5 h-3.5" />
                          Badge
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* BATCHES & TIMINGS */}
      {activeTab === 'batches' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-display text-lg font-bold text-[#0B192C]">
              Manage Academy Batches & Timings
            </h3>
            <button
              onClick={() => setShowNewBatch(true)}
              className="px-4 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Create Batch
            </button>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {state.batches.map((b) => {
              const count = state.users.filter((u) => u.batchId === b.id).length;
              return (
                <div
                  key={b.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
                >
                  <p className="text-xs font-semibold text-[#15803D]">{b.ageGroup}</p>
                  <h4 className="font-display text-lg font-bold text-[#0B192C]">{b.name}</h4>
                  <p className="text-sm font-mono text-slate-700">{b.schedule}</p>
                  <p className="text-xs text-slate-500">
                    {b.days.join(' · ')} · {b.ground}
                  </p>
                  <div className="pt-3 mt-3 border-t border-slate-100 flex justify-between text-xs">
                    <span className="text-slate-600 tabular-nums">
                      {count} / {b.capacity} players
                    </span>
                    <span className="font-mono font-semibold text-[#0B192C] tabular-nums">
                      ₹{b.monthlyFee.toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* SELECTION TRIALS */}
      {activeTab === 'trials' && (
        <div className="space-y-4">
          {upcomingMatchesWithApplicants.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-600">
              No pending trial applications right now.
            </div>
          ) : (
            upcomingMatchesWithApplicants.map((m) => (
              <div
                key={m.id}
                className="bg-white border border-slate-200 rounded-xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h4 className="font-display text-lg font-bold text-[#0B192C]">{m.title}</h4>
                    <p className="text-xs text-slate-500">
                      {m.date} · {m.venue} · Squad Limit: {m.maxSquad}
                    </p>
                  </div>
                  <span className="text-xs font-mono text-slate-600 tabular-nums">
                    {m.applications.length} applicants
                  </span>
                </div>
                <div className="divide-y divide-slate-100">
                  {m.applications.map((app) => {
                    const pl = state.users.find((u) => u.id === app.playerId);
                    if (!pl) return null;
                    return (
                      <div
                        key={app.playerId}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <AcademyAvatar user={pl} size="sm" />
                          <div>
                            <p className="text-sm font-semibold text-[#0B192C]">{pl.name}</p>
                            <p className="text-xs text-slate-500">
                              {pl.playingRole} · {pl.stats?.runs ?? 0} runs · {pl.stats?.wickets ?? 0} wkts
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs font-semibold mr-2 ${
                              app.status === 'selected'
                                ? 'text-[#15803D]'
                                : app.status === 'not-selected'
                                  ? 'text-red-600'
                                  : 'text-[#EA580C]'
                            }`}
                          >
                            {app.status === 'selected'
                              ? 'Selected'
                              : app.status === 'not-selected'
                                ? 'Not Selected'
                                : 'Pending'}
                          </span>
                          <button
                            onClick={() => {
                              onSetSelectionStatus(m.id, pl.id, 'selected');
                              showToast(`Selected ${pl.name} & sent notification`);
                            }}
                            className="px-3 py-1.5 rounded bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold cursor-pointer"
                          >
                            Select
                          </button>
                          <button
                            onClick={() => {
                              onSetSelectionStatus(m.id, pl.id, 'not-selected');
                              showToast(`Updated status for ${pl.name}`);
                            }}
                            className="px-3 py-1.5 rounded border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* PLAYER OF THE WEEK EDITOR */}
      {activeTab === 'potw' && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-2xl">
          <div className="flex items-center gap-2 mb-4">
            <Trophy className="w-5 h-5 text-amber-500" />
            <h3 className="font-display text-lg font-bold text-[#0B192C]">
              Feature Player of the Week
            </h3>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSetPlayerOfTheWeek(
                potwForm.playerId,
                potwForm.headline,
                potwForm.coachMessage
              );
              showToast('Player of the Week spotlight updated!');
            }}
            className="space-y-4"
          >
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Player
              </label>
              <select
                value={potwForm.playerId}
                onChange={(e) => setPotwForm({ ...potwForm, playerId: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                {state.users
                  .filter((u) => u.role === 'player')
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.playingRole})
                    </option>
                  ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Achievement Headline
              </label>
              <input
                value={potwForm.headline}
                onChange={(e) => setPotwForm({ ...potwForm, headline: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Coach Appreciation Message
              </label>
              <textarea
                rows={4}
                value={potwForm.coachMessage}
                onChange={(e) => setPotwForm({ ...potwForm, coachMessage: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-sm font-semibold cursor-pointer"
            >
              Publish Spotlight
            </button>
          </form>
        </div>
      )}

      {/* Action Modals */}
      {selectedPlayer && actionMode && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                {actionMode === 'feedback'
                  ? 'Give Personal Feedback'
                  : actionMode === 'badge'
                    ? 'Award Achievement Badge'
                    : 'Record Match Performance'}
              </h3>
              <button
                onClick={() => {
                  setActionMode(null);
                  setSelectedPlayer(null);
                }}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Player: <span className="font-semibold text-[#0B192C]">{selectedPlayer.name}</span>
            </p>

            {actionMode === 'feedback' && (
              <form onSubmit={handleFeedbackSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Category
                    </label>
                    <select
                      value={feedbackForm.category}
                      onChange={(e) =>
                        setFeedbackForm({
                          ...feedbackForm,
                          category: e.target.value as CoachFeedback['category'],
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    >
                      <option value="Batting">Batting</option>
                      <option value="Bowling">Bowling</option>
                      <option value="Fielding">Fielding</option>
                      <option value="Fitness">Fitness</option>
                      <option value="Leadership">Leadership</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Rating (1–5)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={5}
                      value={feedbackForm.rating}
                      onChange={(e) =>
                        setFeedbackForm({ ...feedbackForm, rating: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Feedback Note
                  </label>
                  <textarea
                    required
                    rows={3}
                    value={feedbackForm.message}
                    onChange={(e) => setFeedbackForm({ ...feedbackForm, message: e.target.value })}
                    placeholder="Share constructive guidance and praise..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
                >
                  Send Feedback
                </button>
              </form>
            )}

            {actionMode === 'badge' && (
              <form onSubmit={handleBadgeSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Select Badge
                  </label>
                  <select
                    value={badgeChoice}
                    onChange={(e) => setBadgeChoice(e.target.value as BadgeId)}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    {state.badges.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — {b.tier}
                      </option>
                    ))}
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] cursor-pointer"
                >
                  Award Badge & Notify Player
                </button>
              </form>
            )}

            {actionMode === 'stats' && (
              <form onSubmit={handleStatsSubmit} className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      + Runs
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={statsDelta.runs}
                      onChange={(e) =>
                        setStatsDelta({ ...statsDelta, runs: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      + Wkts
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={statsDelta.wickets}
                      onChange={(e) =>
                        setStatsDelta({ ...statsDelta, wickets: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      + Catches
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={statsDelta.catches}
                      onChange={(e) =>
                        setStatsDelta({ ...statsDelta, catches: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                    />
                  </div>
                </div>
                <label className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={statsDelta.isMotm}
                    onChange={(e) => setStatsDelta({ ...statsDelta, isMotm: e.target.checked })}
                  />
                  Award Man of the Match
                </label>
                <button
                  type="submit"
                  className="w-full py-2.5 rounded-lg bg-[#0B192C] text-white text-sm font-semibold hover:bg-[#122640] cursor-pointer"
                >
                  Save & Update Leaderboard
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* New Batch Modal */}
      {showNewBatch && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">Create New Batch</h3>
              <button
                onClick={() => setShowNewBatch(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleNewBatchSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Batch Name *
                </label>
                <input
                  required
                  value={batchForm.name}
                  onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                  placeholder="e.g. Fast Bowling Clinic"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Age Group
                  </label>
                  <input
                    value={batchForm.ageGroup}
                    onChange={(e) => setBatchForm({ ...batchForm, ageGroup: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Timings
                  </label>
                  <input
                    value={batchForm.schedule}
                    onChange={(e) => setBatchForm({ ...batchForm, schedule: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Monthly Fee (₹)
                  </label>
                  <input
                    type="number"
                    value={batchForm.monthlyFee}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, monthlyFee: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Capacity
                  </label>
                  <input
                    type="number"
                    value={batchForm.capacity}
                    onChange={(e) =>
                      setBatchForm({ ...batchForm, capacity: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Ground / Nets
                </label>
                <input
                  value={batchForm.ground}
                  onChange={(e) => setBatchForm({ ...batchForm, ground: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
              >
                Create Batch
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
