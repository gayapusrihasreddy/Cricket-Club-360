import React, { useState } from 'react';
import {
  Award,
  Bell,
  CalendarCheck,
  Database,
  Flame,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Menu,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { AppRoute, UserAccount } from '../types';
import { AcademyAvatar, ClubCrest } from './CricketAssets';

interface SidebarLayoutProps {
  currentUser: UserAccount;
  activeRoute: AppRoute;
  unreadNotifications: number;
  demoUsers: { player: UserAccount; coach: UserAccount; admin: UserAccount };
  onNavigate: (route: AppRoute) => void;
  onSwitchUser: (userId: string) => void;
  onLogout: () => void;
  onOpenArchitecture: () => void;
  onResetDemo: () => void;
  children: React.ReactNode;
}

const ROUTE_TITLES: Record<AppRoute, string> = {
  dashboard: 'Dashboard',
  matches: 'Matches & Events',
  leaderboard: 'Leaderboard',
  journey: 'My Cricket Journey',
  badges: 'Badges & Achievements',
  challenges: 'Challenge Zone',
  community: 'Friends & Chat',
  attendance: 'Attendance & Fees',
  notices: 'Notice Board & Gallery',
  notifications: 'Notifications',
  'admin-console': 'Admin Console',
};

export function SidebarLayout({
  currentUser,
  activeRoute,
  unreadNotifications,
  demoUsers,
  onNavigate,
  onSwitchUser,
  onLogout,
  onOpenArchitecture,
  onResetDemo,
  children,
}: SidebarLayoutProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  const navItems: { route: AppRoute; label: string; icon: React.ReactNode; badge?: number }[] = [
    { route: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { route: 'matches', label: 'Matches & Trials', icon: <Trophy className="w-4 h-4" /> },
    { route: 'leaderboard', label: 'Leaderboard', icon: <Sparkles className="w-4 h-4" /> },
    { route: 'journey', label: 'Cricket Journey', icon: <Flame className="w-4 h-4" /> },
    { route: 'badges', label: 'Badges & Awards', icon: <Award className="w-4 h-4" /> },
    { route: 'challenges', label: 'Challenge Zone', icon: <Users className="w-4 h-4" /> },
    { route: 'community', label: 'Friends & Chat', icon: <MessageSquare className="w-4 h-4" /> },
    { route: 'attendance', label: 'Attendance & Fees', icon: <CalendarCheck className="w-4 h-4" /> },
    { route: 'notices', label: 'Notices & Gallery', icon: <Megaphone className="w-4 h-4" /> },
    {
      route: 'notifications',
      label: 'Notifications',
      icon: <Bell className="w-4 h-4" />,
      badge: unreadNotifications > 0 ? unreadNotifications : undefined,
    },
  ];

  if (currentUser.role === 'admin') {
    navItems.splice(1, 0, {
      route: 'admin-console',
      label: 'Admin Controls',
      icon: <ShieldCheck className="w-4 h-4" />,
    });
  }

  const handleSelect = (route: AppRoute) => {
    onNavigate(route);
    setDrawerOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#0B192C] text-white">
      {/* Brand Header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10 shrink-0">
        <button
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <ClubCrest className="w-8 h-8 shrink-0" />
          <div className="min-w-0">
            <p className="font-display font-bold text-sm leading-tight tracking-tight whitespace-nowrap">
              CRICKET CLUB 360
            </p>
            <p className="text-[11px] text-orange-300 font-medium whitespace-nowrap">
              DEMO MODE · CMR School
            </p>
          </div>
        </button>
        <button
          onClick={() => setDrawerOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-white/70 hover:text-white hover:bg-white/10 cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Role Switcher inside sidebar */}
      <div className="px-4 py-3 border-b border-white/10">
        <p className="text-[11px] text-slate-400 mb-2">Quick Demo Role Switch</p>
        <div className="grid grid-cols-3 gap-1 bg-[#06101D] p-1 rounded-lg">
          {([
            { role: 'player', label: 'Player', user: demoUsers.player },
            { role: 'coach', label: 'Coach', user: demoUsers.coach },
            { role: 'admin', label: 'Admin', user: demoUsers.admin },
          ] as const).map((item) => {
            const active = currentUser.role === item.role;
            return (
              <button
                key={item.role}
                onClick={() => onSwitchUser(item.user.id)}
                className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#EA580C] text-white'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const isActive = activeRoute === item.route;
          return (
            <button
              key={item.route}
              onClick={() => handleSelect(item.route)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isActive
                  ? 'bg-[#15803D] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/10'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <span className="shrink-0">{item.icon}</span>
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && (
                <span className="px-1.5 py-0.5 text-[11px] font-mono font-bold rounded bg-[#EA580C] text-white tabular-nums shrink-0">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom utilities */}
      <div className="p-3 border-t border-white/10 space-y-1 shrink-0">
        <button
          onClick={onOpenArchitecture}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <Database className="w-4 h-4 shrink-0" />
          <span className="truncate">Firebase-Ready Blueprint</span>
        </button>
        <button
          onClick={onResetDemo}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4 shrink-0" />
          <span className="truncate">Reset Demo Data</span>
        </button>
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs text-orange-300 hover:text-white hover:bg-orange-500/20 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span className="truncate">Switch Account / Exit</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F4F6F9]">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#06101D]/60"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] h-full shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer shrink-0"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0 flex items-center gap-2 text-sm">
              <span className="hidden sm:inline text-slate-400 capitalize whitespace-nowrap">
                {currentUser.role} Portal
              </span>
              <span className="hidden sm:inline text-slate-300">/</span>
              <h1 className="font-display font-bold text-lg text-[#0B192C] truncate">
                {ROUTE_TITLES[activeRoute]}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:inline text-xs font-mono font-semibold text-[#C2410C] whitespace-nowrap">
              DEMO MODE
            </span>
            <button
              onClick={() => onNavigate('notifications')}
              className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadNotifications > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-[#EA580C]" />
              )}
            </button>
            <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
              <AcademyAvatar user={currentUser} size="sm" />
              <div className="hidden md:block leading-tight">
                <p className="text-sm font-semibold text-[#0B192C] whitespace-nowrap">
                  {currentUser.name}
                </p>
                <p className="text-xs font-mono text-slate-500 whitespace-nowrap">
                  {currentUser.academyId}
                </p>
              </div>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>

        {/* Mandatory Footer */}
        <footer className="bg-white border-t border-slate-200 px-4 sm:px-6 lg:px-8 py-4 mt-auto">
          <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="font-semibold text-[#0B192C]">
                Developed for CMR School, Kundapally
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Powered by{' '}
                <span className="font-semibold text-[#EA580C]">Oroindia.com</span>
              </span>
            </div>
            <span className="text-slate-500">
              DEMO MODE · Local preview storage · Ready for Firebase Auth & Firestore
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
}
