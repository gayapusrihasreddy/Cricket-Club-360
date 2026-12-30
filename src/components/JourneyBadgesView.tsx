import React, { useState } from 'react';
import { Award, Check, Flame, Lock, Plus, X } from 'lucide-react';
import { AcademyState, BadgeId, JourneyEvent, UserAccount } from '../types';
import { AcademyAvatar, BadgeGlyph } from './CricketAssets';

interface JourneyBadgesViewProps {
  mode: 'journey' | 'badges';
  currentUser: UserAccount;
  state: AcademyState;
  onAddJourneyEvent: (event: Omit<JourneyEvent, 'id'>) => void;
  onAwardBadge: (playerId: string, badgeId: BadgeId) => void;
}

export function JourneyBadgesView({
  mode,
  currentUser,
  state,
  onAddJourneyEvent,
  onAwardBadge,
}: JourneyBadgesViewProps) {
  const players = state.users.filter((u) => u.role === 'player');
  const [selectedPlayerId, setSelectedPlayerId] = useState<string>(
    currentUser.role === 'player' ? currentUser.id : players[0]?.id || 'u-p1'
  );
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [form, setForm] = useState({
    title: '',
    date: '2026-12-29',
    type: 'milestone' as JourneyEvent['type'],
    summary: '',
    highlightMetric: '',
  });
  const [toast, setToast] = useState<string | null>(null);

  const player = state.users.find((u) => u.id === selectedPlayerId) || players[0];
  const canManage = currentUser.role === 'coach' || currentUser.role === 'admin';
  const events = state.journeyEvents
    .filter((e) => e.playerId === player?.id)
    .sort((a, b) => b.date.localeCompare(a.date));

  const earnedSet = new Set(player?.earnedBadges || []);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  // Progress curve points for SVG visualization
  const totalRuns = player?.stats?.runs || 120;
  const chartPoints = [
    Math.round(totalRuns * 0.12),
    Math.round(totalRuns * 0.25),
    Math.round(totalRuns * 0.41),
    Math.round(totalRuns * 0.58),
    Math.round(totalRuns * 0.77),
    totalRuns,
  ];
  const maxVal = Math.max(...chartPoints, 100);
  const months = ['May', 'Jul', 'Sep', 'Oct', 'Nov', 'Dec'];

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Player Header & Switcher for Coaches/Admins */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {player && (
          <div className="flex items-center gap-4">
            <AcademyAvatar user={player} size="lg" />
            <div>
              <h2 className="font-display text-xl font-bold text-[#0B192C]">
                {player.name} — {mode === 'journey' ? 'Cricket Journey' : 'Badges & Achievements'}
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                {player.academyId} · {player.playingRole} · Joined {player.joinedDate} ·{' '}
                {earnedSet.size}/{state.badges.length} Badges Earned
              </p>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {canManage && (
            <select
              value={selectedPlayerId}
              onChange={(e) => setSelectedPlayerId(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-300 text-xs font-medium bg-white"
            >
              {players.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
          {mode === 'journey' && canManage && (
            <button
              onClick={() => setShowAddEvent(true)}
              className="px-3.5 py-2 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Milestone
            </button>
          )}
        </div>
      </div>

      {mode === 'journey' ? (
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Timeline */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-lg font-bold text-[#0B192C] mb-5">
              Personal Cricket Timeline
            </h3>
            {events.length === 0 ? (
              <p className="text-sm text-slate-500">No timeline milestones recorded yet.</p>
            ) : (
              <div className="relative pl-6 space-y-6 before:content-[''] before:absolute before:left-[9px] before:top-2 before:bottom-2 before:w-px before:bg-slate-200">
                {events.map((ev) => (
                  <div key={ev.id} className="relative">
                    <span
                      className={`absolute -left-6 top-1 w-5 h-5 rounded-full flex items-center justify-center ring-4 ring-white ${
                        ev.type === 'badge'
                          ? 'bg-[#EA580C]'
                          : ev.type === 'selection'
                            ? 'bg-[#0B192C]'
                            : 'bg-[#15803D]'
                      }`}
                    >
                      <Flame className="w-2.5 h-2.5 text-white" />
                    </span>
                    <div className="pb-1">
                      <p className="text-xs font-mono text-slate-500">
                        {ev.date} · <span className="capitalize">{ev.type}</span>
                        {ev.highlightMetric && (
                          <span className="text-[#C2410C] font-semibold">
                            {' '}· {ev.highlightMetric}
                          </span>
                        )}
                      </p>
                      <h4 className="font-display font-bold text-base text-[#0B192C] mt-0.5">
                        {ev.title}
                      </h4>
                      <p className="text-sm text-slate-600 mt-1 leading-relaxed">{ev.summary}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Progress Over Time Chart */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-lg font-bold text-[#0B192C] mb-1">
                Cumulative Runs Progress
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Season progression at Cricket Club 360
              </p>
              <svg viewBox="0 0 320 150" className="w-full h-auto" aria-label="Runs progress chart">
                {[30, 70, 110].map((y) => (
                  <line key={y} x1="28" y1={y} x2="305" y2={y} stroke="#E2E8F0" strokeDasharray="3 3" />
                ))}
                <polyline
                  fill="none"
                  stroke="#15803D"
                  strokeWidth="3"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={chartPoints
                    .map((v, i) => {
                      const x = 35 + i * 52;
                      const y = 120 - (v / maxVal) * 95;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />
                {chartPoints.map((v, i) => {
                  const x = 35 + i * 52;
                  const y = 120 - (v / maxVal) * 95;
                  return (
                    <g key={i}>
                      <circle cx={x} cy={y} r="4.5" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />
                      <text x={x} y={y - 9} textAnchor="middle" fontSize="9" fill="#0B192C" fontFamily="JetBrains Mono, monospace">
                        {v}
                      </text>
                      <text x={x} y="140" textAnchor="middle" fontSize="9.5" fill="#64748B">
                        {months[i]}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <h3 className="font-display text-base font-bold text-[#0B192C] mb-3">
                Career Highlights
              </h3>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Highest Score</p>
                  <p className="font-mono font-bold text-lg text-[#0B192C] tabular-nums">
                    {player?.stats?.highestScore ?? 0}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Best Bowling</p>
                  <p className="font-mono font-bold text-lg text-[#15803D] tabular-nums">
                    {player?.stats?.bestBowling ?? '—'}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">MOTM Awards</p>
                  <p className="font-mono font-bold text-lg text-[#EA580C] tabular-nums">
                    {player?.stats?.motmAwards ?? 0}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-lg">
                  <p className="text-xs text-slate-500">Best Streak</p>
                  <p className="font-mono font-bold text-lg text-[#0B192C] tabular-nums">
                    {player?.attendanceStreak ?? 0} days
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* BADGES & ACHIEVEMENTS GRID (All 10 Official Badges) */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {state.badges.map((badge) => {
            const earned = earnedSet.has(badge.id);
            const tierBg =
              badge.tier === 'Gold'
                ? 'bg-amber-500 text-white'
                : badge.tier === 'Orange'
                  ? 'bg-[#EA580C] text-white'
                  : badge.tier === 'Emerald'
                    ? 'bg-[#15803D] text-white'
                    : 'bg-[#0B192C] text-white';

            return (
              <div
                key={badge.id}
                className={`rounded-xl border p-5 flex flex-col justify-between transition-colors ${
                  earned
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-50/80 border-dashed border-slate-300 opacity-85'
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                        earned ? tierBg : 'bg-slate-200 text-slate-500'
                      }`}
                    >
                      <BadgeGlyph iconName={badge.iconName} className="w-6 h-6" />
                    </div>
                    <span
                      className={`text-xs font-semibold ${
                        earned ? 'text-[#15803D]' : 'text-slate-500 inline-flex items-center gap-1'
                      }`}
                    >
                      {earned ? (
                        <>
                          <Award className="w-3.5 h-3.5" /> Earned
                        </>
                      ) : (
                        <>
                          <Lock className="w-3 h-3" /> Locked
                        </>
                      )}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0B192C] mt-4">
                    {badge.name}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-500">{badge.criteria}</span>
                  {canManage && !earned && player && (
                    <button
                      onClick={() => {
                        onAwardBadge(player.id, badge.id);
                        showToast(`Awarded "${badge.name}" to ${player.name}`);
                      }}
                      className="px-2.5 py-1 rounded bg-[#EA580C] text-white text-[11px] font-semibold shrink-0 cursor-pointer"
                    >
                      Award
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Journey Event Modal */}
      {showAddEvent && player && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                Add Journey Milestone
              </h3>
              <button
                onClick={() => setShowAddEvent(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.title.trim()) return;
                onAddJourneyEvent({
                  playerId: player.id,
                  ...form,
                });
                showToast(`Milestone added to ${player.name}'s journey`);
                setShowAddEvent(false);
                setForm({
                  title: '',
                  date: '2026-12-29',
                  type: 'milestone',
                  summary: '',
                  highlightMetric: '',
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Title *</label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. First Inter-District Fifty"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as JourneyEvent['type'] })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="milestone">Milestone</option>
                    <option value="match">Match</option>
                    <option value="selection">Selection</option>
                    <option value="performance">Performance</option>
                    <option value="badge">Badge</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Highlight Stat (optional)
                </label>
                <input
                  value={form.highlightMetric}
                  onChange={(e) => setForm({ ...form, highlightMetric: e.target.value })}
                  placeholder="e.g. 54* (38)"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Summary</label>
                <textarea
                  rows={3}
                  value={form.summary}
                  onChange={(e) => setForm({ ...form, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
              >
                Save Milestone
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
