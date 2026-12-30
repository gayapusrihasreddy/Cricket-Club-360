import React, { useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Shield,
  Trophy,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ASSETS } from '../data/seedData';
import { AcademyState, PlayingRole } from '../types';
import { AcademyAvatar, AcademyImage, ClubCrest } from './CricketAssets';

interface LoginViewProps {
  state: AcademyState;
  onLogin: (userId: string) => void;
  onRegisterPlayer: (payload: {
    name: string;
    age: number;
    schoolGrade: string;
    playingRole: PlayingRole;
    guardianName: string;
    guardianPhone: string;
    email: string;
    preferredBatchId: string;
  }) => void;
}

export function LoginView({ state, onLogin, onRegisterPlayer }: LoginViewProps) {
  const [showRegister, setShowRegister] = useState(false);
  const [registeredSuccess, setRegisteredSuccess] = useState(false);
  const [form, setForm] = useState({
    name: '',
    age: 14,
    schoolGrade: 'Grade 9-A',
    playingRole: 'All-rounder' as PlayingRole,
    guardianName: '',
    guardianPhone: '',
    email: '',
    preferredBatchId: state.batches[0]?.id || 'b-1',
  });

  const playerDemo = state.users.find((u) => u.id === 'u-p1')!;
  const coachDemo = state.users.find((u) => u.id === 'u-c1')!;
  const adminDemo = state.users.find((u) => u.id === 'u-a1')!;
  const potwPlayer = state.users.find((u) => u.id === state.playerOfTheWeek.playerId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.guardianName.trim()) return;
    onRegisterPlayer(form);
    setRegisteredSuccess(true);
    setForm({
      name: '',
      age: 14,
      schoolGrade: 'Grade 9-A',
      playingRole: 'All-rounder',
      guardianName: '',
      guardianPhone: '',
      email: '',
      preferredBatchId: state.batches[0]?.id || 'b-1',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#0B192C]">
      {/* Top 3-zone header */}
      <header className="bg-[#0B192C] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <div className="flex items-center gap-2.5 shrink-0">
            <ClubCrest className="w-8 h-8 shrink-0" />
            <span className="font-display font-bold text-lg tracking-tight whitespace-nowrap shrink-0">
              CRICKET CLUB 360
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-sm text-white/80">
            <a href="#roles" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Demo Dashboards
            </a>
            <a href="#spotlight" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Player of the Week
            </a>
            <a href="#programs" className="hover:text-white transition-colors whitespace-nowrap shrink-0">
              Training Batches
            </a>
            <span className="text-orange-300 font-medium whitespace-nowrap shrink-0">
              DEMO MODE
            </span>
          </nav>

          <button
            onClick={() => {
              setRegisteredSuccess(false);
              setShowRegister(true);
            }}
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Join Academy
          </button>
        </div>
      </header>

      {/* Hero Split Section */}
      <section className="relative bg-[#0B192C] text-white overflow-hidden">
        <div className="absolute inset-0">
          <AcademyImage
            src={ASSETS.heroStadium}
            alt="CMR School Cricket Club 360 ground at golden hour"
            className="w-full h-full object-cover object-center opacity-40"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06101D]/95 via-[#0B192C]/85 to-[#0B192C]/55" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <p className="text-sm font-medium text-orange-400 tracking-wide mb-3">
              CMR School, Kundapally · Official Digital Cricket Academy · DEMO MODE
            </p>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl leading-[1.08] tracking-tight text-white [text-wrap:balance]">
              Train. Play. Connect. Become a Champion.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-slate-200 max-w-2xl leading-relaxed">
              One unified academy platform for players, coaches, and administrators — manage batches, attendance, match trials, live leaderboards, weekly challenges, and safe team chat.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                onClick={() => onLogin(playerDemo.id)}
                className="px-5 py-3 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white font-semibold text-sm flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Enter as Player ({playerDemo.name.split(' ')[0]})
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => onLogin(coachDemo.id)}
                className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Coach Portal
              </button>
              <button
                onClick={() => onLogin(adminDemo.id)}
                className="px-5 py-3 rounded-lg bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Admin Console
              </button>
            </div>
          </div>

          {/* Right Highlight Card: Player of the Week Preview */}
          {potwPlayer && (
            <div id="spotlight" className="lg:col-span-5">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 text-white">
                <div className="flex items-center justify-between gap-3 mb-4">
                  <span className="text-xs font-semibold text-orange-300 tracking-wide">
                    Player of the Week · {state.playerOfTheWeek.weekLabel}
                  </span>
                  <Trophy className="w-5 h-5 text-amber-400 shrink-0" />
                </div>
                <div className="flex items-center gap-4">
                  <AcademyAvatar user={potwPlayer} size="xl" className="ring-2 ring-orange-400/70" />
                  <div className="min-w-0">
                    <h2 className="font-display text-2xl font-bold truncate">{potwPlayer.name}</h2>
                    <p className="text-sm text-slate-200 mt-0.5">
                      {potwPlayer.playingRole} · Jersey #{potwPlayer.jerseyNumber} · {potwPlayer.academyId}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-sm text-slate-100 leading-relaxed">
                  “{state.playerOfTheWeek.coachMessage}”
                </p>
                <div className="mt-4 pt-4 border-t border-white/15 flex flex-wrap gap-x-4 gap-y-1 text-xs text-emerald-300 font-medium">
                  {state.playerOfTheWeek.highlights.map((h) => (
                    <span key={h}>· {h}</span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Academy Numbers Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
              {state.users.filter((u) => u.role === 'player').length}
            </p>
            <p className="text-xs text-slate-600 mt-1">Active Showcase Players</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-[#15803D] tabular-nums">
              {state.batches.length}
            </p>
            <p className="text-xs text-slate-600 mt-1">Structured Age-Group Batches</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-[#EA580C] tabular-nums">
              {state.matches.length}
            </p>
            <p className="text-xs text-slate-600 mt-1">Scheduled & Recorded Matches</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-bold text-[#0B192C] tabular-nums">
              {state.badges.length}
            </p>
            <p className="text-xs text-slate-600 mt-1">Official Achievement Badges</p>
          </div>
        </div>
      </section>

      {/* Three Role Login Cards */}
      <section id="roles" className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="max-w-2xl mb-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0B192C] tracking-tight">
            Explore Role-Based Dashboards
          </h2>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Choose any fictional demo account below to experience Cricket Club 360 immediately. All changes save locally in your browser.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Player Card */}
          <button
            onClick={() => onLogin(playerDemo.id)}
            className="text-left bg-white border border-slate-200 hover:border-[#15803D] rounded-xl p-6 transition-all flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-50 text-[#15803D] flex items-center justify-center">
                  <UserCheck className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-slate-500">{playerDemo.academyId}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B192C]">Player Dashboard</h3>
              <p className="text-sm text-slate-600 mt-1">{playerDemo.name} · {playerDemo.playingRole} (U-16)</p>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Digital Cricket ID card, personal statistics, private guardian details, Cricket Journey timeline, badges, match trials, and safe teammate chat.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#15803D]">
              <span>Launch Player View</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* Coach Card */}
          <button
            onClick={() => onLogin(coachDemo.id)}
            className="text-left bg-white border border-slate-200 hover:border-[#0B192C] rounded-xl p-6 transition-all flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#0B192C] flex items-center justify-center">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-slate-500">{coachDemo.academyId}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B192C]">Coach Dashboard</h3>
              <p className="text-sm text-slate-600 mt-1">{coachDemo.name} · Head Coach</p>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Manage students & batches, mark daily attendance, record match scorecards, give feedback, award badges, run trials, and update leaderboards.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#0B192C]">
              <span>Launch Coach View</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>

          {/* Admin Card */}
          <button
            onClick={() => onLogin(adminDemo.id)}
            className="text-left bg-white border border-slate-200 hover:border-[#EA580C] rounded-xl p-6 transition-all flex flex-col justify-between group cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 rounded-lg bg-orange-50 text-[#EA580C] flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <span className="text-xs font-mono text-slate-500">{adminDemo.academyId}</span>
              </div>
              <h3 className="font-display text-xl font-bold text-[#0B192C]">Academy Admin</h3>
              <p className="text-sm text-slate-600 mt-1">{adminDemo.name} · Academy Director</p>
              <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                Oversee coaches, players, schedules, fee ledger, new student registrations, announcements, user permissions, and chat moderation.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-sm font-semibold text-[#EA580C]">
              <span>Launch Admin Console</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </button>
        </div>

        {/* Batches Overview */}
        <div id="programs" className="mt-14">
          <h2 className="font-display text-2xl font-bold text-[#0B192C] tracking-tight mb-6">
            Academy Batches & Timings
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            {state.batches.map((batch) => {
              const coach = state.users.find((u) => u.id === batch.coachId);
              return (
                <div
                  key={batch.id}
                  className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between"
                >
                  <div>
                    <p className="text-xs text-[#15803D] font-semibold">
                      {batch.ageGroup} · {batch.ground}
                    </p>
                    <h3 className="font-display text-lg font-bold text-[#0B192C] mt-1">
                      {batch.name}
                    </h3>
                    <p className="text-sm font-mono text-slate-700 mt-2">{batch.schedule}</p>
                    <p className="text-xs text-slate-500 mt-1">{batch.days.join(' · ')}</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
                    <span>{coach?.name || 'Academy Coach'}</span>
                    <span className="font-mono font-semibold text-[#0B192C] tabular-nums">
                      ₹{batch.monthlyFee.toLocaleString('en-IN')}/mo
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-[#0B192C] text-slate-300 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <span className="font-semibold text-white">Developed for CMR School, Kundapally</span>
            <span aria-hidden="true">·</span>
            <span>Powered by <span className="text-orange-400 font-semibold">Oroindia.com</span></span>
          </div>
          <p className="text-slate-400">
            DEMO MODE · Fictional showcase records · Firebase-ready architecture
          </p>
        </div>
      </footer>

      {/* Registration Modal */}
      {showRegister && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/70 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-display text-xl font-bold text-[#0B192C]">
                  Academy Registration (Demo)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Parent/guardian details remain private and are reviewed by Academy Admin.
                </p>
              </div>
              <button
                onClick={() => setShowRegister(false)}
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {registeredSuccess ? (
              <div className="py-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-[#15803D] mx-auto mb-3" />
                <h4 className="font-display text-lg font-bold text-[#0B192C]">
                  Registration Submitted!
                </h4>
                <p className="text-sm text-slate-600 mt-2 max-w-sm mx-auto">
                  Your demo application has been sent to the Academy Admin Console. Switch to the Admin account to approve it!
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setShowRegister(false);
                      onLogin(adminDemo.id);
                    }}
                    className="px-4 py-2 rounded-lg bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] cursor-pointer"
                  >
                    Open Admin Console
                  </button>
                  <button
                    onClick={() => setShowRegister(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Student Full Name *
                    </label>
                    <input
                      required
                      value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g. Karthik Rao"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Age *
                    </label>
                    <input
                      type="number"
                      min={7}
                      max={19}
                      required
                      value={form.age}
                      onChange={(e) => setForm({ ...form, age: Number(e.target.value) })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      School Grade
                    </label>
                    <input
                      value={form.schoolGrade}
                      onChange={(e) => setForm({ ...form, schoolGrade: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred Role
                    </label>
                    <select
                      value={form.playingRole}
                      onChange={(e) => setForm({ ...form, playingRole: e.target.value as PlayingRole })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    >
                      <option value="Batter">Batter</option>
                      <option value="Bowler">Bowler</option>
                      <option value="All-rounder">All-rounder</option>
                      <option value="Wicketkeeper">Wicketkeeper</option>
                    </select>
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Parent/Guardian Name *
                    </label>
                    <input
                      required
                      value={form.guardianName}
                      onChange={(e) => setForm({ ...form, guardianName: e.target.value })}
                      placeholder="Protected contact"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Guardian Phone
                    </label>
                    <input
                      value={form.guardianPhone}
                      onChange={(e) => setForm({ ...form, guardianPhone: e.target.value })}
                      placeholder="+91 98XXX XXXXX"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Student Email (Demo)
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="student@cmrschool.demo"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Preferred Batch
                    </label>
                    <select
                      value={form.preferredBatchId}
                      onChange={(e) => setForm({ ...form, preferredBatchId: e.target.value })}
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                    >
                      {state.batches.map((b) => (
                        <option key={b.id} value={b.id}>
                          {b.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <p className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-lg p-3">
                  Privacy Note: In real deployment, signed parental consent and supervised communication controls are required before activating a youth player account.
                </p>
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRegister(false)}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-[#15803D] text-white text-sm font-semibold hover:bg-[#14532D] cursor-pointer"
                  >
                    Submit Demo Request
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
