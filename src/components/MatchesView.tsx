import React, { useState } from 'react';
import { Calendar, Check, MapPin, Plus, Trophy, Users, X } from 'lucide-react';
import { AcademyState, CricketMatch, UserAccount } from '../types';
import { AcademyAvatar } from './CricketAssets';

interface MatchesViewProps {
  currentUser: UserAccount;
  state: AcademyState;
  onApplyMatch: (matchId: string) => void;
  onSetSelectionStatus: (
    matchId: string,
    playerId: string,
    status: 'selected' | 'not-selected'
  ) => void;
  onCreateMatch: (match: {
    title: string;
    type: CricketMatch['type'];
    date: string;
    time: string;
    venue: string;
    opponent: string;
    teamId: string;
    format: string;
    description: string;
    maxSquad: number;
  }) => void;
}

export function MatchesView({
  currentUser,
  state,
  onApplyMatch,
  onSetSelectionStatus,
  onCreateMatch,
}: MatchesViewProps) {
  const [tab, setTab] = useState<'upcoming' | 'history'>('upcoming');
  const [selectedScorecard, setSelectedScorecard] = useState<CricketMatch | null>(null);
  const [selectedSquadMatch, setSelectedSquadMatch] = useState<CricketMatch | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({
    title: '',
    type: 'Tournament' as CricketMatch['type'],
    date: '2027-01-24',
    time: '8:30 AM',
    venue: 'CMR School Main Oval, Kundapally',
    opponent: '',
    teamId: state.teams[0]?.id || 't-1',
    format: 'T20',
    description: '',
    maxSquad: 15,
  });
  const [toast, setToast] = useState<string | null>(null);

  const canManage = currentUser.role === 'coach' || currentUser.role === 'admin';
  const upcoming = state.matches.filter((m) => m.status === 'upcoming');
  const completed = state.matches.filter((m) => m.status === 'completed');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          <button
            onClick={() => setTab('upcoming')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'upcoming'
                ? 'bg-white text-[#0B192C] shadow-xs'
                : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            Upcoming & Trials ({upcoming.length})
          </button>
          <button
            onClick={() => setTab('history')}
            className={`px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
              tab === 'history'
                ? 'bg-white text-[#0B192C] shadow-xs'
                : 'text-slate-600 hover:text-[#0B192C]'
            }`}
          >
            Match History & Scorecards ({completed.length})
          </button>
        </div>

        {canManage && (
          <button
            onClick={() => setShowCreate(true)}
            className="px-4 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer w-fit"
          >
            <Plus className="w-4 h-4" />
            Announce Match / Trial
          </button>
        )}
      </div>

      {/* Upcoming Matches */}
      {tab === 'upcoming' && (
        <div className="grid lg:grid-cols-2 gap-5">
          {upcoming.map((m) => {
            const team = state.teams.find((t) => t.id === m.teamId);
            const myApp = m.applications.find((a) => a.playerId === currentUser.id);
            const selectedCount = m.applications.filter((a) => a.status === 'selected').length;
            return (
              <div
                key={m.id}
                className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#15803D]">
                      {m.type} · {m.format}
                    </span>
                    <span className="font-mono text-slate-500">
                      {team?.shortName || 'CMR'}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-[#0B192C] mt-1.5">
                    {m.title}
                  </h3>
                  <p className="text-sm font-medium text-slate-700 mt-1">
                    vs {m.opponent}
                  </p>
                  <p className="text-sm text-slate-600 mt-2 leading-relaxed">
                    {m.description}
                  </p>
                  <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#EA580C]" />
                      {m.date} · {m.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                      {m.venue}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      {selectedCount}/{m.maxSquad} selected ({m.applications.length} applied)
                    </span>
                  </div>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                  <button
                    onClick={() => setSelectedSquadMatch(m)}
                    className="text-xs font-semibold text-[#0B192C] hover:text-[#15803D] cursor-pointer"
                  >
                    {canManage ? 'Manage Selection Trials' : 'View Squad List'}
                  </button>

                  {currentUser.role === 'player' ? (
                    myApp ? (
                      <span
                        className={`text-xs font-bold ${
                          myApp.status === 'selected'
                            ? 'text-[#15803D]'
                            : myApp.status === 'not-selected'
                              ? 'text-red-600'
                              : 'text-[#EA580C]'
                        }`}
                      >
                        {myApp.status === 'selected'
                          ? 'Selected for Match'
                          : myApp.status === 'not-selected'
                            ? 'Not Selected'
                            : 'Applied · Trial Pending'}
                      </span>
                    ) : (
                      <button
                        onClick={() => {
                          onApplyMatch(m.id);
                          showToast(`Applied for ${m.title}!`);
                        }}
                        className="px-4 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold cursor-pointer"
                      >
                        Apply to Play
                      </button>
                    )
                  ) : (
                    <button
                      onClick={() => setSelectedSquadMatch(m)}
                      className="px-4 py-2 rounded-lg bg-[#0B192C] hover:bg-[#122640] text-white text-xs font-semibold cursor-pointer"
                    >
                      Review Applicants
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Completed Matches / Scorecards */}
      {tab === 'history' && (
        <div className="space-y-4">
          {completed.map((m) => (
            <div
              key={m.id}
              className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-slate-500">
                  {m.type} · {m.format} · {m.date} · {m.venue}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0B192C]">{m.title}</h3>
                <p className="text-sm font-semibold text-[#15803D]">{m.result}</p>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs font-mono text-slate-700 pt-1 tabular-nums">
                  <span>CMR: {m.academyScore}</span>
                  <span>{m.opponent}: {m.opponentScore}</span>
                </div>
                {m.manOfTheMatchName && (
                  <p className="text-xs text-[#C2410C] inline-flex items-center gap-1.5 pt-1 font-medium">
                    <Trophy className="w-3.5 h-3.5" />
                    Man of the Match: {m.manOfTheMatchName}
                  </p>
                )}
              </div>
              <button
                onClick={() => setSelectedScorecard(m)}
                className="px-4 py-2.5 rounded-lg bg-[#0B192C] hover:bg-[#122640] text-white text-xs font-semibold cursor-pointer shrink-0 w-fit"
              >
                Open Full Scorecard
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Scorecard Modal */}
      {selectedScorecard && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 border border-slate-200">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200">
              <div>
                <p className="text-xs text-[#15803D] font-semibold">
                  {selectedScorecard.type} · {selectedScorecard.date}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0B192C]">
                  {selectedScorecard.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1">{selectedScorecard.result}</p>
              </div>
              <button
                onClick={() => setSelectedScorecard(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-5 space-y-6">
              <div>
                <h4 className="font-display text-sm font-bold text-[#0B192C] mb-2">
                  Batting Scorecard ({selectedScorecard.academyScore})
                </h4>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-2 px-3">Batter</th>
                        <th className="py-2 px-3">Dismissal</th>
                        <th className="py-2 px-3 text-right">R</th>
                        <th className="py-2 px-3 text-right">B</th>
                        <th className="py-2 px-3 text-right">4s/6s</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {(selectedScorecard.battingCard || []).map((b, i) => (
                        <tr key={i}>
                          <td className="py-2 px-3 font-sans font-semibold text-[#0B192C]">
                            {b.playerName}
                          </td>
                          <td className="py-2 px-3 font-sans text-slate-500">{b.howOut}</td>
                          <td className="py-2 px-3 text-right font-bold">{b.runs}</td>
                          <td className="py-2 px-3 text-right text-slate-600">{b.balls}</td>
                          <td className="py-2 px-3 text-right text-slate-600">
                            {b.fours}/{b.sixes}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div>
                <h4 className="font-display text-sm font-bold text-[#0B192C] mb-2">
                  Bowling Figures
                </h4>
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="py-2 px-3">Bowler</th>
                        <th className="py-2 px-3 text-right">O</th>
                        <th className="py-2 px-3 text-right">R</th>
                        <th className="py-2 px-3 text-right">W</th>
                        <th className="py-2 px-3 text-right">Econ</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                      {(selectedScorecard.bowlingCard || []).map((b, i) => (
                        <tr key={i}>
                          <td className="py-2 px-3 font-sans font-semibold text-[#0B192C]">
                            {b.playerName}
                          </td>
                          <td className="py-2 px-3 text-right">{b.overs}</td>
                          <td className="py-2 px-3 text-right">{b.runs}</td>
                          <td className="py-2 px-3 text-right font-bold text-[#15803D]">
                            {b.wickets}
                          </td>
                          <td className="py-2 px-3 text-right text-slate-600">
                            {b.economy.toFixed(2)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Squad / Trials Modal */}
      {selectedSquadMatch && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto p-6 border border-slate-200">
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-200">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B192C]">
                  {selectedSquadMatch.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Squad Selection & Applicants ({selectedSquadMatch.applications.length})
                </p>
              </div>
              <button
                onClick={() => setSelectedSquadMatch(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {state.matches
                .find((m) => m.id === selectedSquadMatch.id)
                ?.applications.map((app) => {
                  const pl = state.users.find((u) => u.id === app.playerId);
                  if (!pl) return null;
                  return (
                    <div key={app.playerId} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <AcademyAvatar user={pl} size="sm" />
                        <div>
                          <p className="text-sm font-semibold text-[#0B192C]">{pl.name}</p>
                          <p className="text-xs text-slate-500">
                            {pl.playingRole} · {app.status}
                          </p>
                        </div>
                      </div>
                      {canManage ? (
                        <div className="flex gap-1.5">
                          <button
                            onClick={() => {
                              onSetSelectionStatus(selectedSquadMatch.id, pl.id, 'selected');
                              showToast(`Selected ${pl.name}`);
                            }}
                            className="px-2.5 py-1 rounded bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                          >
                            Select
                          </button>
                          <button
                            onClick={() => {
                              onSetSelectionStatus(selectedSquadMatch.id, pl.id, 'not-selected');
                              showToast(`Updated ${pl.name}`);
                            }}
                            className="px-2.5 py-1 rounded border border-slate-300 text-xs font-semibold cursor-pointer"
                          >
                            Decline
                          </button>
                        </div>
                      ) : (
                        <span
                          className={`text-xs font-semibold capitalize ${
                            app.status === 'selected'
                              ? 'text-[#15803D]'
                              : app.status === 'not-selected'
                                ? 'text-red-600'
                                : 'text-[#EA580C]'
                          }`}
                        >
                          {app.status === 'applied' ? 'Pending' : app.status}
                        </span>
                      )}
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Create Match Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                Announce Match / Selection Trial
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
                if (!form.title.trim() || !form.opponent.trim()) return;
                onCreateMatch(form);
                showToast('Match announced & players notified!');
                setShowCreate(false);
                setForm({
                  ...form,
                  title: '',
                  opponent: '',
                  description: '',
                });
              }}
              className="space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Match Title *
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Republic Day Friendly Cup"
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
                  <select
                    value={form.type}
                    onChange={(e) =>
                      setForm({ ...form, type: e.target.value as CricketMatch['type'] })
                    }
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    <option value="Tournament">Tournament</option>
                    <option value="Practice Match">Practice Match</option>
                    <option value="Inter-School">Inter-School</option>
                    <option value="Selection Trial">Selection Trial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Format</label>
                  <input
                    value={form.format}
                    onChange={(e) => setForm({ ...form, format: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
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
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Opponent *
                  </label>
                  <input
                    required
                    value={form.opponent}
                    onChange={(e) => setForm({ ...form, opponent: e.target.value })}
                    placeholder="e.g. DPS Secunderabad XI"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Team</label>
                  <select
                    value={form.teamId}
                    onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                  >
                    {state.teams.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Venue</label>
                <input
                  value={form.venue}
                  onChange={(e) => setForm({ ...form, venue: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Details & Reporting Note
                </label>
                <textarea
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] cursor-pointer"
              >
                Publish Match & Notify Squad
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
