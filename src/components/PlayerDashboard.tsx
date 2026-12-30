import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  Calendar,
  Eye,
  EyeOff,
  Lock,
  Printer,
  Star,
  Trophy,
} from 'lucide-react';
import { AcademyState, AppRoute, UserAccount } from '../types';
import { AcademyAvatar, BadgeGlyph, ClubCrest } from './CricketAssets';

interface PlayerDashboardProps {
  player: UserAccount;
  state: AcademyState;
  onNavigate: (route: AppRoute) => void;
  onApplyMatch: (matchId: string) => void;
}

export function PlayerDashboard({
  player,
  state,
  onNavigate,
  onApplyMatch,
}: PlayerDashboardProps) {
  const [showGuardian, setShowGuardian] = useState(false);

  const batch = state.batches.find((b) => b.id === player.batchId);
  const team = state.teams.find((t) => t.id === player.teamId);
  const coach = state.users.find((u) => u.id === player.coachId);
  const teammates = state.users.filter(
    (u) => u.role === 'player' && u.teamId === player.teamId && u.id !== player.id
  );
  const myAttendance = state.attendance.filter((a) => a.playerId === player.id);
  const presentCount = myAttendance.filter((a) => a.status === 'present').length;
  const attendancePct =
    myAttendance.length > 0 ? Math.round((presentCount / myAttendance.length) * 100) : 100;

  const myFees = state.fees.filter((f) => f.playerId === player.id);
  const pendingFee = myFees.find((f) => f.status !== 'paid');
  const myFeedback = state.coachFeedback
    .filter((f) => f.playerId === player.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const upcomingMatches = state.matches.filter((m) => m.status === 'upcoming').slice(0, 3);
  const earnedBadgeDefs = state.badges.filter((b) =>
    (player.earnedBadges || []).includes(b.id)
  );
  const potwUser = state.users.find((u) => u.id === state.playerOfTheWeek.playerId);

  const stats = player.stats;

  return (
    <div className="space-y-6">
      {/* Welcome & Digital Cricket Identity Card */}
      <div className="grid xl:grid-cols-12 gap-6 items-stretch">
        {/* Digital Cricket ID Card */}
        <div className="xl:col-span-5 bg-gradient-to-br from-[#06101D] via-[#0B192C] to-[#14532D] text-white rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <ClubCrest className="w-9 h-9 shrink-0" />
              <div>
                <p className="font-display font-bold text-sm tracking-wide">CRICKET CLUB 360</p>
                <p className="text-[11px] text-orange-300">Official Digital Player ID</p>
              </div>
            </div>
            <span className="font-mono text-xs font-semibold text-white/90 tabular-nums">
              {player.academyId}
            </span>
          </div>

          <div className="my-6 flex items-center gap-4">
            <AcademyAvatar
              user={player}
              size="xl"
              className="ring-2 ring-[#F97316] shadow-lg"
            />
            <div className="min-w-0">
              <p className="text-xs text-emerald-300 font-medium">
                {player.playingRole} · Jersey #{player.jerseyNumber}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight truncate">
                {player.name}
              </h2>
              <p className="text-xs text-slate-300 mt-1">
                Age {player.age} · {player.schoolGrade} · {batch?.name || 'Academy Squad'}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t border-white/15 grid grid-cols-3 gap-3 text-xs">
            <div>
              <p className="text-slate-400">Batting</p>
              <p className="font-semibold text-white mt-0.5 truncate">{player.battingStyle}</p>
            </div>
            <div>
              <p className="text-slate-400">Bowling</p>
              <p className="font-semibold text-white mt-0.5 truncate">{player.bowlingStyle}</p>
            </div>
            <div>
              <p className="text-slate-400">Joined</p>
              <p className="font-mono font-semibold text-white mt-0.5 tabular-nums">
                {player.joinedDate.slice(0, 7)}
              </p>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-3 pt-3 border-t border-white/10">
            <span className="text-[11px] text-slate-300">CMR School, Kundapally</span>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-orange-300 hover:text-white transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print ID Card
            </button>
          </div>
        </div>

        {/* Right Side: KPI Summary & Player of the Week */}
        <div className="xl:col-span-7 flex flex-col gap-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Total Runs</p>
              <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
                {stats?.runs ?? 0}
              </p>
              <p className="text-xs text-[#15803D] mt-1 tabular-nums">
                Avg {stats?.battingAvg ?? 0} · HS {stats?.highestScore ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Total Wickets</p>
              <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
                {stats?.wickets ?? 0}
              </p>
              <p className="text-xs text-slate-600 mt-1 tabular-nums">
                Best {stats?.bestBowling ?? '—'} · Econ {stats?.bowlingEcon ?? 0}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Attendance</p>
              <p className="font-mono text-2xl font-bold text-[#15803D] mt-1 tabular-nums">
                {attendancePct}%
              </p>
              <p className="text-xs text-[#EA580C] mt-1 tabular-nums">
                {player.attendanceStreak ?? 0}-day streak
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Matches Played</p>
              <p className="font-mono text-2xl font-bold text-[#0B192C] mt-1 tabular-nums">
                {stats?.matches ?? 0}
              </p>
              <p className="text-xs text-slate-600 mt-1 tabular-nums">
                {stats?.catches ?? 0} catches · {stats?.motmAwards ?? 0} MOTM
              </p>
            </div>
          </div>

          {/* Player of the Week Spotlight */}
          {potwUser && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 flex-1 flex flex-col justify-between">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <AcademyAvatar user={potwUser} size="lg" />
                  <div>
                    <p className="text-xs font-semibold text-[#EA580C]">
                      Player of the Week · {state.playerOfTheWeek.weekLabel}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#0B192C]">
                      {potwUser.name}
                    </h3>
                    <p className="text-xs text-slate-600">{state.playerOfTheWeek.headline}</p>
                  </div>
                </div>
                <Trophy className="w-6 h-6 text-amber-500 shrink-0" />
              </div>
              <p className="text-sm text-slate-700 mt-3 leading-relaxed">
                “{state.playerOfTheWeek.coachMessage}”
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-3 text-xs text-slate-600">
                  {state.playerOfTheWeek.highlights.map((h) => (
                    <span key={h}>· {h}</span>
                  ))}
                </div>
                <button
                  onClick={() => onNavigate('leaderboard')}
                  className="text-xs font-semibold text-[#15803D] hover:underline flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  View Leaderboard
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Upcoming Matches */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-[#0B192C]">
              Upcoming Matches & Events
            </h3>
            <button
              onClick={() => onNavigate('matches')}
              className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              View All
            </button>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingMatches.map((m) => {
              const app = m.applications.find((a) => a.playerId === player.id);
              return (
                <div
                  key={m.id}
                  className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs text-slate-500">
                      {m.type} · {m.date} · {m.time}
                    </p>
                    <p className="font-semibold text-[#0B192C] mt-0.5">{m.title}</p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      vs {m.opponent} · {m.venue}
                    </p>
                  </div>
                  <div className="shrink-0">
                    {app ? (
                      <span
                        className={`text-xs font-semibold ${
                          app.status === 'selected'
                            ? 'text-[#15803D]'
                            : app.status === 'not-selected'
                              ? 'text-red-600'
                              : 'text-[#EA580C]'
                        }`}
                      >
                        {app.status === 'selected'
                          ? 'Selected for Squad'
                          : app.status === 'not-selected'
                            ? 'Not Selected'
                            : 'Applied · Pending Trial'}
                      </span>
                    ) : (
                      <button
                        onClick={() => onApplyMatch(m.id)}
                        className="px-3.5 py-2 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Apply to Play
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Assigned Batch, Coach & Fee Status */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <h3 className="font-display text-lg font-bold text-[#0B192C] mb-4">
              Training Group & Coach
            </h3>
            {coach && (
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <AcademyAvatar user={coach} size="md" />
                <div>
                  <p className="font-semibold text-sm text-[#0B192C]">{coach.name}</p>
                  <p className="text-xs text-slate-600">{coach.specialization}</p>
                </div>
              </div>
            )}
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Batch</span>
                <span className="font-medium text-[#0B192C] text-right">{batch?.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Timings</span>
                <span className="font-mono text-xs text-[#0B192C] text-right">
                  {batch?.schedule}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Team</span>
                <span className="font-medium text-[#0B192C] text-right">{team?.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Fee Status</span>
                <span
                  className={`font-semibold text-xs ${
                    pendingFee ? 'text-[#EA580C]' : 'text-[#15803D]'
                  }`}
                >
                  {pendingFee
                    ? `${pendingFee.month} Due (₹${pendingFee.amount.toLocaleString('en-IN')})`
                    : 'All Fees Paid'}
                </span>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs text-slate-500 mb-2">Teammates ({teammates.length})</p>
              <div className="flex flex-wrap gap-2">
                {teammates.map((tm) => (
                  <div
                    key={tm.id}
                    className="flex items-center gap-2 pr-2 py-1 text-xs text-slate-700"
                  >
                    <AcademyAvatar user={tm} size="sm" />
                    <span className="font-medium">{tm.name.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Private Guardian Info */}
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#0B192C]" />
                <h3 className="font-display text-base font-bold text-[#0B192C]">
                  Private Guardian Details
                </h3>
              </div>
              <button
                onClick={() => setShowGuardian((v) => !v)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B192C] cursor-pointer"
              >
                {showGuardian ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showGuardian ? 'Hide' : 'Reveal'}
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Visible only to you, your guardian, and academy admin.
            </p>
            {player.guardian && (
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-500">Guardian</span>
                  <span className="font-medium text-[#0B192C]">
                    {player.guardian.name} ({player.guardian.relationship})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Phone</span>
                  <span className="font-mono text-xs text-[#0B192C]">
                    {showGuardian ? player.guardian.phone : '+91 ••••• ••209'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Email</span>
                  <span className="font-mono text-xs text-[#0B192C]">
                    {showGuardian ? player.guardian.email : '••••••@parent.demo'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Consent</span>
                  <span className="text-xs font-semibold text-[#15803D]">
                    {player.guardian.consentSigned ? 'Signed (Demo)' : 'Pending'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Row: Coach Feedback & Earned Badges */}
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-[#0B192C]">
              Recent Coach Feedback
            </h3>
            <button
              onClick={() => onNavigate('journey')}
              className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              My Journey
            </button>
          </div>
          {myFeedback.length === 0 ? (
            <p className="text-sm text-slate-500">No personal feedback recorded yet.</p>
          ) : (
            <div className="space-y-4">
              {myFeedback.slice(0, 2).map((fb) => (
                <div key={fb.id} className="pb-4 border-b border-slate-100 last:pb-0 last:border-0">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      {fb.category} · {fb.coachName} · {fb.date}
                    </span>
                    <span className="flex items-center gap-0.5 text-amber-500 font-semibold">
                      <Star className="w-3.5 h-3.5 fill-amber-400" />
                      {fb.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{fb.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-display text-lg font-bold text-[#0B192C]">
              Earned Badges ({earnedBadgeDefs.length}/{state.badges.length})
            </h3>
            <button
              onClick={() => onNavigate('badges')}
              className="text-xs font-semibold text-[#15803D] hover:underline cursor-pointer"
            >
              All Badges
            </button>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {earnedBadgeDefs.slice(0, 6).map((b) => (
              <div
                key={b.id}
                className="flex items-center gap-2.5 p-2.5 rounded-lg bg-slate-50 border border-slate-200"
              >
                <div className="w-8 h-8 rounded-lg bg-[#0B192C] text-orange-400 flex items-center justify-center shrink-0">
                  <BadgeGlyph iconName={b.iconName} className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0B192C] truncate">{b.name}</p>
                  <p className="text-[11px] text-slate-500">{b.tier}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#15803D]" />
              Next session: {batch?.schedule}
            </span>
            <button
              onClick={() => onNavigate('challenges')}
              className="font-semibold text-[#EA580C] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              Weekly Challenges
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
