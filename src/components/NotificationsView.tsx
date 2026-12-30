import React, { useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CheckCheck,
  IndianRupee,
  MessageSquare,
  Star,
  Trophy,
  UserPlus,
} from 'lucide-react';
import { AcademyState, AppRoute, NotificationItem, UserAccount } from '../types';

interface NotificationsViewProps {
  currentUser: UserAccount;
  state: AcademyState;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onNavigate: (route: AppRoute) => void;
}

const TYPE_ICON: Record<NotificationItem['type'], React.ReactNode> = {
  friend: <UserPlus className="w-4 h-4 text-[#15803D]" />,
  message: <MessageSquare className="w-4 h-4 text-[#0B192C]" />,
  match: <Trophy className="w-4 h-4 text-[#EA580C]" />,
  selection: <Star className="w-4 h-4 text-amber-500" />,
  schedule: <Calendar className="w-4 h-4 text-[#0B192C]" />,
  feedback: <Award className="w-4 h-4 text-[#15803D]" />,
  achievement: <Award className="w-4 h-4 text-[#EA580C]" />,
  fee: <IndianRupee className="w-4 h-4 text-red-600" />,
};

export function NotificationsView({
  currentUser,
  state,
  onMarkRead,
  onMarkAllRead,
  onNavigate,
}: NotificationsViewProps) {
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  const items = state.notifications
    .filter((n) => n.userId === currentUser.id || n.userId === 'all')
    .filter((n) => (filter === 'unread' ? !n.read : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              filter === 'all' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
            }`}
          >
            All Notifications
          </button>
          <button
            onClick={() => setFilter('unread')}
            className={`px-4 py-2 text-xs font-semibold rounded-md cursor-pointer ${
              filter === 'unread' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
            }`}
          >
            Unread
          </button>
        </div>

        <button
          onClick={onMarkAllRead}
          className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <CheckCheck className="w-4 h-4 text-[#15803D]" />
          Mark All as Read
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            <Bell className="w-8 h-8 mx-auto text-slate-300 mb-2" />
            You are all caught up!
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              className={`p-4 flex items-start gap-4 transition-colors ${
                n.read ? 'bg-white' : 'bg-emerald-50/40'
              }`}
            >
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                {TYPE_ICON[n.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold text-sm text-[#0B192C]">{n.title}</p>
                  <span className="text-[11px] font-mono text-slate-500 shrink-0">
                    {n.createdAt.slice(0, 10)}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">{n.body}</p>
                <div className="mt-2 flex items-center gap-4 text-xs">
                  <button
                    onClick={() => {
                      onMarkRead(n.id);
                      onNavigate(n.linkTo);
                    }}
                    className="font-semibold text-[#15803D] hover:underline cursor-pointer"
                  >
                    Open Page
                  </button>
                  {!n.read && (
                    <button
                      onClick={() => onMarkRead(n.id)}
                      className="text-slate-500 hover:text-[#0B192C] cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
