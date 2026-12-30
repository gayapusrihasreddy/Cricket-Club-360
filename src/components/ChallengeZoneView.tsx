import React, { useState } from 'react';
import { Check, CheckCircle2, Flame, Plus, Target, X } from 'lucide-react';
import { AcademyState, UserAccount, WeeklyChallenge } from '../types';

interface ChallengeZoneViewProps {
  currentUser: UserAccount;
  state: AcademyState;
  onSubmitChallengeEntry: (challengeId: string, value: number) => void;
  onVerifyChallengeEntry: (challengeId: string, playerId: string) => void;
  onCreateChallenge: (payload: {
    title: string;
    category: WeeklyChallenge['category'];
    target: string;
    unit: string;
    dueDate: string;
    description: string;
  }) => void;
}

export function ChallengeZoneView({
  currentUser,
  state,
  onSubmitChallengeEntry,
  onVerifyChallengeEntry,
  onCreateChallenge,
}: ChallengeZoneViewProps) {
  const [catFilter, setCatFilter] = useState<'All' | WeeklyChallenge['category']>('All');
  const [scoreInputs, setScoreInputs] = useState<Record<string, string>>({});
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    category: 'Batting' as WeeklyChallenge['category'],
    target: '',
    unit: 'pts',
    dueDate: '2027-01-12',
    description: '',
  });
  const [toast, setToast] = useState<string | null>(null);

  const canManage = currentUser.role === 'coach' || currentUser.role === 'admin';
  const filtered = state.challenges.filter((c) =>
    catFilter === 'All' ? true : c.category === catFilter
  );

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

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          {(['All', 'Batting', 'Bowling', 'Fielding', 'Fitness'] as const).map((cat) => (
            <button
              key={cat}
              onClick={() => setCatFilter(cat)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                catFilter === cat
                  ? 'bg-white text-[#0B192C] shadow-xs'
                  : 'text-slate-600 hover:text-[#0B192C]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        {canManage && (
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer w-fit"
          >
            <Plus className="w-4 h-4" />
            Publish Weekly Challenge
          </button>
        )}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {filtered.map((ch) => {
          const sortedEntries = [...ch.entries].sort((a, b) => b.value - a.value);
          return (
            <div
              key={ch.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-[#15803D] inline-flex items-center gap-1">
                    {ch.category === 'Fitness' ? (
                      <Flame className="w-3.5 h-3.5 text-[#EA580C]" />
                    ) : (
                      <Target className="w-3.5 h-3.5" />
                    )}
                    {ch.category} · {ch.weekLabel}
                  </span>
                  <span className="font-mono text-slate-500">Due {ch.dueDate}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-[#0B192C] mt-2">
                  {ch.title}
                </h3>
                <p className="text-xs font-semibold text-[#C2410C] mt-1">
                  Target: {ch.target}
                </p>
                <p className="text-sm text-slate-600 mt-2 leading-relaxed">{ch.description}</p>

                {/* Results Leaderboard inside card */}
                <div className="mt-4 pt-4 border-t border-slate-100">
                  <p className="text-xs font-semibold text-slate-700 mb-2">
                    Top Attempts ({sortedEntries.length})
                  </p>
                  <div className="space-y-2">
                    {sortedEntries.slice(0, 4).map((entry, idx) => (
                      <div
                        key={entry.playerId}
                        className="flex items-center justify-between text-xs bg-slate-50 rounded-lg px-3 py-2"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-mono font-bold text-slate-500 w-4">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-[#0B192C] truncate">
                            {entry.playerName}
                          </span>
                          {entry.verified ? (
                            <CheckCircle2
                              className="w-3.5 h-3.5 text-[#15803D] shrink-0"
                              aria-label="Verified by coach"
                            />
                          ) : (
                            <span className="text-[11px] text-[#EA580C]">Pending</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-mono font-bold text-[#0B192C] tabular-nums">
                            {entry.value} {entry.unit}
                          </span>
                          {canManage && !entry.verified && (
                            <button
                              onClick={() => {
                                onVerifyChallengeEntry(ch.id, entry.playerId);
                                showToast(`Verified ${entry.playerName}'s score`);
                              }}
                              className="px-2 py-0.5 rounded bg-[#15803D] text-white text-[11px] font-semibold cursor-pointer"
                            >
                              Verify
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Player Score Submission */}
              {currentUser.role === 'player' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const raw = Number(scoreInputs[ch.id]);
                    if (!Number.isFinite(raw) || raw < 0) return;
                    onSubmitChallengeEntry(ch.id, raw);
                    setScoreInputs({ ...scoreInputs, [ch.id]: '' });
                    showToast(`Submitted ${raw} ${ch.unit} for ${ch.title}`);
                  }}
                  className="mt-4 pt-4 border-t border-slate-100 flex gap-2"
                >
                  <input
                    type="number"
                    min={0}
                    required
                    value={scoreInputs[ch.id] || ''}
                    onChange={(e) =>
                      setScoreInputs({ ...scoreInputs, [ch.id]: e.target.value })
                    }
                    placeholder={`Log your ${ch.unit}...`}
                    className="flex-1 px-3 py-2 rounded-lg border border-slate-300 text-xs font-mono"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-[#0B192C] hover:bg-[#122640] text-white text-xs font-semibold cursor-pointer whitespace-nowrap"
                  >
                    Log Attempt
                  </button>
                </form>
              )}
            </div>
          );
        })}
      </div>

      {/* Create Challenge Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                Publish Weekly Challenge
              </h3>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!form.title.trim()) return;
                onCreateChallenge(form);
                showToast('New weekly challenge published!');
                setShowCreate(false);
                setForm({
                  title: '',
                  category: 'Batting',
                  target: '',
                  unit: 'pts',
                  dueDate: '2027-01-12',
                  description: '',
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Challenge Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Straight Drive Precision Drill"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as WeeklyChallenge['category'],
                      })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="Batting">Batting</option>
                    <option value="Bowling">Bowling</option>
                    <option value="Fielding">Fielding</option>
                    <option value="Fitness">Fitness</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Score Unit
                  </label>
                  <input
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Target</label>
                  <input
                    required
                    value={form.target}
                    onChange={(e) => setForm({ ...form, target: e.target.value })}
                    placeholder="e.g. 10 clean hits"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
              >
                Publish Challenge
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
