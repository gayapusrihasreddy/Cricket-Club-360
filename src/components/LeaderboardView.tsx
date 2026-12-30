import React, { useMemo, useState } from 'react';
import { Award, Check, Trophy } from 'lucide-react';
import { AcademyState, UserAccount } from '../types';
import { AcademyAvatar } from './CricketAssets';

type BoardCategory =
  | 'most-runs'
  | 'most-wickets'
  | 'best-batter'
  | 'best-bowler'
  | 'best-fielder'
  | 'motm'
  | 'weekly'
  | 'monthly'
  | 'teams';

interface LeaderboardViewProps {
  currentUser: UserAccount;
  state: AcademyState;
  onRecordPerformance: (
    playerId: string,
    delta: { runs: number; wickets: number; catches: number; isMotm: boolean }
  ) => void;
}

const CATEGORIES: { id: BoardCategory; label: string }[] = [
  { id: 'most-runs', label: 'Most Runs' },
  { id: 'most-wickets', label: 'Most Wickets' },
  { id: 'best-batter', label: 'Best Batter' },
  { id: 'best-bowler', label: 'Best Bowler' },
  { id: 'best-fielder', label: 'Best Fielder' },
  { id: 'motm', label: 'Man of the Match' },
  { id: 'weekly', label: 'Weekly Top' },
  { id: 'monthly', label: 'Monthly Top' },
  { id: 'teams', label: 'Team Rankings' },
];

export function LeaderboardView({
  currentUser,
  state,
  onRecordPerformance,
}: LeaderboardViewProps) {
  const [category, setCategory] = useState<BoardCategory>('most-runs');
  const [coachUpdate, setCoachUpdate] = useState({
    playerId: state.users.find((u) => u.role === 'player')?.id || 'u-p1',
    runs: 25,
    wickets: 1,
    catches: 1,
    isMotm: false,
  });
  const [toast, setToast] = useState<string | null>(null);

  const canManage = currentUser.role === 'coach' || currentUser.role === 'admin';
  const potwPlayer = state.users.find((u) => u.id === state.playerOfTheWeek.playerId);

  const rankedPlayers = useMemo(() => {
    const players = state.users.filter((u) => u.role === 'player' && u.stats);
    return [...players].sort((a, b) => {
      const sa = a.stats!;
      const sb = b.stats!;
      switch (category) {
        case 'most-runs':
          return sb.runs - sa.runs;
        case 'most-wickets':
          return sb.wickets - sa.wickets;
        case 'best-batter':
          return sb.battingAvg - sa.battingAvg;
        case 'best-bowler':
          return (
            (sb.wickets > 0 ? 1 : 0) - (sa.wickets > 0 ? 1 : 0) ||
            (sa.bowlingEcon || 99) - (sb.bowlingEcon || 99) ||
            sb.wickets - sa.wickets
          );
        case 'best-fielder':
          return sb.catches + sb.runOuts + sb.stumpings - (sa.catches + sa.runOuts + sa.stumpings);
        case 'motm':
          return sb.motmAwards - sa.motmAwards || sb.monthlyPoints - sa.monthlyPoints;
        case 'weekly':
          return sb.weeklyPoints - sa.weeklyPoints;
        case 'monthly':
          return sb.monthlyPoints - sa.monthlyPoints;
        default:
          return sb.runs - sa.runs;
      }
    });
  }, [state.users, category]);

  const rankedTeams = useMemo(() => {
    return [...state.teams].sort((a, b) => b.points - a.points);
  }, [state.teams]);

  const metricForPlayer = (p: UserAccount) => {
    const s = p.stats!;
    switch (category) {
      case 'most-runs':
        return { main: `${s.runs}`, sub: `HS ${s.highestScore} · SR ${s.strikeRate}` };
      case 'most-wickets':
        return { main: `${s.wickets}`, sub: `Best ${s.bestBowling} · Econ ${s.bowlingEcon}` };
      case 'best-batter':
        return { main: `${s.battingAvg.toFixed(1)}`, sub: `${s.runs} runs · ${s.fifties}×50` };
      case 'best-bowler':
        return { main: `${s.bowlingEcon > 0 ? s.bowlingEcon.toFixed(2) : '—'}`, sub: `${s.wickets} wkts` };
      case 'best-fielder':
        return {
          main: `${s.catches + s.runOuts + s.stumpings}`,
          sub: `${s.catches} ct · ${s.runOuts} RO · ${s.stumpings} st`,
        };
      case 'motm':
        return { main: `${s.motmAwards}`, sub: `${s.matches} matches` };
      case 'weekly':
        return { main: `${s.weeklyPoints} pts`, sub: `${s.weeklyRuns}r · ${s.weeklyWickets}w` };
      case 'monthly':
      default:
        return { main: `${s.monthlyPoints} pts`, sub: `${s.runs}r · ${s.wickets}w` };
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Player of the Week Banner */}
      {potwPlayer && (
        <div className="bg-gradient-to-r from-[#0B192C] via-[#122640] to-[#14532D] text-white rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <AcademyAvatar user={potwPlayer} size="xl" className="ring-2 ring-amber-400" />
            <div>
              <p className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5" />
                Player of the Week · {state.playerOfTheWeek.weekLabel}
              </p>
              <h2 className="font-display text-2xl font-bold mt-1">{potwPlayer.name}</h2>
              <p className="text-sm text-slate-200 mt-1 max-w-2xl">
                {state.playerOfTheWeek.headline}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-emerald-200">
            {state.playerOfTheWeek.highlights.map((h) => (
              <span key={h} className="bg-white/10 px-3 py-1.5 rounded-lg">
                {h}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1.5 bg-slate-200/70 rounded-xl">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setCategory(cat.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
              category === cat.id
                ? 'bg-[#0B192C] text-white'
                : 'text-slate-700 hover:bg-white/80'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className={canManage ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {category === 'teams' ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">#</th>
                      <th className="py-3 px-4">Team</th>
                      <th className="py-3 px-4 text-right">P</th>
                      <th className="py-3 px-4 text-right">W</th>
                      <th className="py-3 px-4 text-right">L</th>
                      <th className="py-3 px-4 text-right">NRR</th>
                      <th className="py-3 px-4 text-right">Pts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                    {rankedTeams.map((team, idx) => (
                      <tr key={team.id} className={idx === 0 ? 'bg-emerald-50/40' : ''}>
                        <td className="py-3.5 px-4 font-bold text-[#0B192C]">{idx + 1}</td>
                        <td className="py-3.5 px-4 font-sans">
                          <p className="font-bold text-[#0B192C]">{team.name}</p>
                          <p className="text-xs text-slate-500">{team.category}</p>
                        </td>
                        <td className="py-3.5 px-4 text-right">{team.played}</td>
                        <td className="py-3.5 px-4 text-right text-[#15803D] font-semibold">
                          {team.won}
                        </td>
                        <td className="py-3.5 px-4 text-right text-slate-600">{team.lost}</td>
                        <td className="py-3.5 px-4 text-right">{team.netRunRate}</td>
                        <td className="py-3.5 px-4 text-right font-bold text-[#EA580C]">
                          {team.points}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-xs text-slate-600 border-b border-slate-200">
                    <tr>
                      <th className="py-3 px-4">Rank</th>
                      <th className="py-3 px-4">Player</th>
                      <th className="py-3 px-4">Role & Team</th>
                      <th className="py-3 px-4 text-right">Key Metric</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {rankedPlayers.map((p, idx) => {
                      const metric = metricForPlayer(p);
                      const team = state.teams.find((t) => t.id === p.teamId);
                      return (
                        <tr
                          key={p.id}
                          className={
                            idx === 0
                              ? 'bg-amber-50/50'
                              : p.id === currentUser.id
                                ? 'bg-emerald-50/40'
                                : ''
                          }
                        >
                          <td className="py-3.5 px-4 font-mono font-bold text-[#0B192C] tabular-nums">
                            {idx === 0 ? (
                              <span className="inline-flex items-center gap-1 text-[#C2410C]">
                                <Award className="w-4 h-4 text-amber-500" />1
                              </span>
                            ) : (
                              idx + 1
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <AcademyAvatar user={p} size="sm" />
                              <div>
                                <p className="font-semibold text-[#0B192C]">{p.name}</p>
                                <p className="text-xs font-mono text-slate-500">{p.academyId}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-xs text-slate-600">
                            {p.playingRole} · {team?.shortName || 'CMR'}
                          </td>
                          <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                            <p className="font-bold text-[#0B192C] text-base">{metric.main}</p>
                            <p className="text-[11px] text-slate-500">{metric.sub}</p>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        {/* Coach Stats Update Box */}
        {canManage && (
          <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-display text-base font-bold text-[#0B192C]">
              Update Match Statistics
            </h3>
            <p className="text-xs text-slate-500 mt-0.5 mb-4">
              Record new runs, wickets, catches, or MOTM awards to recalculate leaderboard rankings live.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                onRecordPerformance(coachUpdate.playerId, {
                  runs: coachUpdate.runs,
                  wickets: coachUpdate.wickets,
                  catches: coachUpdate.catches,
                  isMotm: coachUpdate.isMotm,
                });
                const pl = state.users.find((u) => u.id === coachUpdate.playerId);
                setToast(`Leaderboard updated for ${pl?.name}`);
              }}
              className="space-y-3"
            >
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Player</label>
                <select
                  value={coachUpdate.playerId}
                  onChange={(e) => setCoachUpdate({ ...coachUpdate, playerId: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
                >
                  {state.users
                    .filter((u) => u.role === 'player')
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Runs</label>
                  <input
                    type="number"
                    min={0}
                    value={coachUpdate.runs}
                    onChange={(e) =>
                      setCoachUpdate({ ...coachUpdate, runs: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Wkts</label>
                  <input
                    type="number"
                    min={0}
                    value={coachUpdate.wickets}
                    onChange={(e) =>
                      setCoachUpdate({ ...coachUpdate, wickets: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Ct</label>
                  <input
                    type="number"
                    min={0}
                    value={coachUpdate.catches}
                    onChange={(e) =>
                      setCoachUpdate({ ...coachUpdate, catches: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-2 rounded-lg border border-slate-300 text-sm font-mono"
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={coachUpdate.isMotm}
                  onChange={(e) => setCoachUpdate({ ...coachUpdate, isMotm: e.target.checked })}
                />
                Include Man of the Match award
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold cursor-pointer"
              >
                Save & Recalculate Ranks
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
