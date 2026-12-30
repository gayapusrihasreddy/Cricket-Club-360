import { useEffect, useMemo, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { AttendanceFeesView } from './components/AttendanceFeesView';
import { ChallengeZoneView } from './components/ChallengeZoneView';
import { CoachDashboard } from './components/CoachDashboard';
import { CommunityChatView } from './components/CommunityChatView';
import { JourneyBadgesView } from './components/JourneyBadgesView';
import { LeaderboardView } from './components/LeaderboardView';
import { LoginView } from './components/LoginView';
import { MatchesView } from './components/MatchesView';
import { NoticeGalleryView } from './components/NoticeGalleryView';
import { NotificationsView } from './components/NotificationsView';
import { PlayerDashboard } from './components/PlayerDashboard';
import { SettingsArchitectureModal } from './components/SettingsArchitectureModal';
import { SidebarLayout } from './components/SidebarLayout';
import { activeRepository } from './services/repository';
import {
  AcademyState,
  AppRoute,
  AttendanceRecord,
  BadgeId,
  CoachFeedback,
  CricketMatch,
  GalleryItem,
  JourneyEvent,
  Notice,
  PlayingRole,
  UserAccount,
  WeeklyChallenge,
} from './types';

function makeId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || parts[0]?.[1] || '')).toUpperCase();
}

export default function App() {
  const [state, setState] = useState<AcademyState>(() => activeRepository.load());
  const [activeRoute, setActiveRoute] = useState<AppRoute>('dashboard');
  const [showArchModal, setShowArchModal] = useState(false);

  useEffect(() => {
    activeRepository.save(state);
  }, [state]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) || null,
    [state.users, state.currentUserId]
  );

  const demoUsers = useMemo(() => {
    const player = state.users.find((u) => u.id === 'u-p1') || state.users.find((u) => u.role === 'player')!;
    const coach = state.users.find((u) => u.id === 'u-c1') || state.users.find((u) => u.role === 'coach')!;
    const admin = state.users.find((u) => u.id === 'u-a1') || state.users.find((u) => u.role === 'admin')!;
    return { player, coach, admin };
  }, [state.users]);

  const unreadNotifications = useMemo(() => {
    if (!currentUser) return 0;
    return state.notifications.filter(
      (n) => (n.userId === currentUser.id || n.userId === 'all') && !n.read
    ).length;
  }, [state.notifications, currentUser]);

  const handleLogin = (userId: string) => {
    setState((prev) => ({ ...prev, currentUserId: userId }));
    setActiveRoute('dashboard');
  };

  const handleLogout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
    setActiveRoute('dashboard');
  };

  const handleResetDemo = () => {
    const fresh = activeRepository.reset();
    setState({ ...fresh, currentUserId: currentUser?.id || null });
    setActiveRoute('dashboard');
  };

  const handleRegisterPlayer = (payload: {
    name: string;
    age: number;
    schoolGrade: string;
    playingRole: PlayingRole;
    guardianName: string;
    guardianPhone: string;
    email: string;
    preferredBatchId: string;
  }) => {
    setState((prev) => ({
      ...prev,
      pendingRegistrations: [
        {
          id: makeId('reg'),
          ...payload,
          submittedAt: new Date().toISOString().slice(0, 10),
          status: 'pending',
        },
        ...prev.pendingRegistrations,
      ],
      notifications: [
        {
          id: makeId('nt'),
          userId: 'u-a1',
          type: 'schedule',
          title: 'New Student Registration',
          body: `${payload.name} (${payload.playingRole}) submitted a demo application.`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'admin-console',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleApplyMatch = (matchId: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        if (m.applications.some((a) => a.playerId === currentUser.id)) return m;
        return {
          ...m,
          applications: [
            ...m.applications,
            {
              playerId: currentUser.id,
              appliedAt: new Date().toISOString().slice(0, 10),
              status: 'applied',
            },
          ],
        };
      }),
      notifications: [
        {
          id: makeId('nt'),
          userId: 'u-c1',
          type: 'match',
          title: 'New Match Trial Application',
          body: `${currentUser.name} applied to play in an upcoming fixture.`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'matches',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleSetSelectionStatus = (
    matchId: string,
    playerId: string,
    status: 'selected' | 'not-selected'
  ) => {
    const match = state.matches.find((m) => m.id === matchId);
    setState((prev) => ({
      ...prev,
      matches: prev.matches.map((m) => {
        if (m.id !== matchId) return m;
        return {
          ...m,
          applications: m.applications.map((a) =>
            a.playerId === playerId ? { ...a, status } : a
          ),
        };
      }),
      notifications: [
        {
          id: makeId('nt'),
          userId: playerId,
          type: 'selection',
          title: status === 'selected' ? 'Squad Selection Confirmed' : 'Selection Trial Update',
          body:
            status === 'selected'
              ? `Congratulations! You were selected for ${match?.title || 'the upcoming match'}.`
              : `Thank you for applying to ${match?.title || 'the upcoming match'}. Keep training for the next selection!`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'matches',
        },
        ...prev.notifications,
      ],
      journeyEvents:
        status === 'selected'
          ? [
              {
                id: makeId('j'),
                playerId,
                date: new Date().toISOString().slice(0, 10),
                title: `Selected for ${match?.title || 'Academy Squad'}`,
                type: 'selection',
                summary: `Chosen by coaching staff for upcoming fixture vs ${match?.opponent || 'opponents'}.`,
              },
              ...prev.journeyEvents,
            ]
          : prev.journeyEvents,
    }));
  };

  const handleCreateMatch = (payload: {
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
  }) => {
    setState((prev) => ({
      ...prev,
      matches: [
        {
          id: makeId('m'),
          ...payload,
          status: 'upcoming',
          trialOpen: true,
          applications: [],
        },
        ...prev.matches,
      ],
      notifications: [
        {
          id: makeId('nt'),
          userId: 'all',
          type: 'match',
          title: `New ${payload.type}: ${payload.title}`,
          body: `Scheduled for ${payload.date} at ${payload.venue}. Apply now in Matches & Trials!`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'matches',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleAssignPlayerBatchTeam = (playerId: string, batchId: string, teamId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === playerId ? { ...u, batchId, teamId } : u
      ),
    }));
  };

  const handleCreateBatch = (batch: {
    name: string;
    ageGroup: string;
    schedule: string;
    days: string[];
    ground: string;
    monthlyFee: number;
    capacity: number;
  }) => {
    setState((prev) => ({
      ...prev,
      batches: [
        ...prev.batches,
        {
          id: makeId('b'),
          coachId: currentUser?.id || 'u-c1',
          ...batch,
        },
      ],
      notifications: [
        {
          id: makeId('nt'),
          userId: 'all',
          type: 'schedule',
          title: `New Batch Added: ${batch.name}`,
          body: `${batch.schedule} at ${batch.ground} (${batch.ageGroup}).`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'attendance',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleGiveFeedback = (payload: {
    playerId: string;
    category: CoachFeedback['category'];
    message: string;
    rating: number;
  }) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      coachFeedback: [
        {
          id: makeId('fb'),
          playerId: payload.playerId,
          coachId: currentUser.id,
          coachName: currentUser.name,
          date: new Date().toISOString().slice(0, 10),
          category: payload.category,
          message: payload.message,
          rating: payload.rating,
        },
        ...prev.coachFeedback,
      ],
      notifications: [
        {
          id: makeId('nt'),
          userId: payload.playerId,
          type: 'feedback',
          title: `New ${payload.category} Feedback`,
          body: `${currentUser.name} left feedback (${payload.rating}/5): "${payload.message.slice(0, 75)}"`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'journey',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleAwardBadge = (playerId: string, badgeId: BadgeId) => {
    const badge = state.badges.find((b) => b.id === badgeId);
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== playerId) return u;
        const current = u.earnedBadges || [];
        if (current.includes(badgeId)) return u;
        return { ...u, earnedBadges: [...current, badgeId] };
      }),
      journeyEvents: [
        {
          id: makeId('j'),
          playerId,
          date: new Date().toISOString().slice(0, 10),
          title: `Earned Badge: ${badge?.name || badgeId}`,
          type: 'badge',
          summary: badge?.description || 'Awarded by coaching staff.',
        },
        ...prev.journeyEvents,
      ],
      notifications: [
        {
          id: makeId('nt'),
          userId: playerId,
          type: 'achievement',
          title: `New Badge Unlocked: ${badge?.name || badgeId}`,
          body: `Congratulations! Coach awarded you the ${badge?.name} badge.`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'badges',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleRecordPerformance = (
    playerId: string,
    delta: { runs: number; wickets: number; catches: number; isMotm: boolean }
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== playerId || !u.stats) return u;
        const s = u.stats;
        const newMatches = s.matches + 1;
        const newRuns = s.runs + delta.runs;
        const newWkts = s.wickets + delta.wickets;
        const newPts =
          delta.runs + delta.wickets * 20 + delta.catches * 10 + (delta.isMotm ? 40 : 0);
        return {
          ...u,
          stats: {
            ...s,
            matches: newMatches,
            runs: newRuns,
            highestScore: Math.max(s.highestScore, delta.runs),
            wickets: newWkts,
            catches: s.catches + delta.catches,
            fifties: s.fifties + (delta.runs >= 50 && delta.runs < 100 ? 1 : 0),
            hundreds: s.hundreds + (delta.runs >= 100 ? 1 : 0),
            battingAvg: Number((newRuns / Math.max(newMatches - 2, 1)).toFixed(1)),
            motmAwards: s.motmAwards + (delta.isMotm ? 1 : 0),
            weeklyRuns: s.weeklyRuns + delta.runs,
            weeklyWickets: s.weeklyWickets + delta.wickets,
            weeklyPoints: s.weeklyPoints + newPts,
            monthlyPoints: s.monthlyPoints + newPts,
          },
        };
      }),
    }));
  };

  const handleSetPlayerOfTheWeek = (
    playerId: string,
    headline: string,
    coachMessage: string
  ) => {
    const pl = state.users.find((u) => u.id === playerId);
    setState((prev) => ({
      ...prev,
      playerOfTheWeek: {
        playerId,
        weekLabel: 'Current Week · Updated',
        headline,
        coachMessage,
        highlights: [
          `${pl?.stats?.weeklyRuns ?? 0} weekly runs`,
          `${pl?.stats?.weeklyWickets ?? 0} weekly wickets`,
          `${pl?.attendanceStreak ?? 0}-day streak`,
        ],
      },
      notifications: [
        {
          id: makeId('nt'),
          userId: 'all',
          type: 'achievement',
          title: `Player of the Week: ${pl?.name || 'Academy Star'}`,
          body: headline,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'leaderboard',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleAddJourneyEvent = (event: Omit<JourneyEvent, 'id'>) => {
    setState((prev) => ({
      ...prev,
      journeyEvents: [{ id: makeId('j'), ...event }, ...prev.journeyEvents],
    }));
  };

  const handleSubmitChallengeEntry = (challengeId: string, value: number) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((ch) => {
        if (ch.id !== challengeId) return ch;
        const withoutMine = ch.entries.filter((e) => e.playerId !== currentUser.id);
        return {
          ...ch,
          entries: [
            ...withoutMine,
            {
              playerId: currentUser.id,
              playerName: currentUser.name,
              value,
              unit: ch.unit,
              verified: false,
              submittedAt: new Date().toISOString().slice(0, 10),
            },
          ],
        };
      }),
    }));
  };

  const handleVerifyChallengeEntry = (challengeId: string, playerId: string) => {
    setState((prev) => ({
      ...prev,
      challenges: prev.challenges.map((ch) => {
        if (ch.id !== challengeId) return ch;
        return {
          ...ch,
          entries: ch.entries.map((e) =>
            e.playerId === playerId ? { ...e, verified: true } : e
          ),
        };
      }),
    }));
  };

  const handleCreateChallenge = (payload: {
    title: string;
    category: WeeklyChallenge['category'];
    target: string;
    unit: string;
    dueDate: string;
    description: string;
  }) => {
    setState((prev) => ({
      ...prev,
      challenges: [
        {
          id: makeId('ch'),
          ...payload,
          weekLabel: 'New Weekly Challenge',
          coachId: currentUser?.id || 'u-c1',
          entries: [],
        },
        ...prev.challenges,
      ],
    }));
  };

  const handleMarkAttendance = (
    playerId: string,
    batchId: string,
    date: string,
    status: AttendanceRecord['status']
  ) => {
    setState((prev) => {
      const existing = prev.attendance.find(
        (a) => a.playerId === playerId && a.date === date
      );
      const updatedAttendance = existing
        ? prev.attendance.map((a) => (a.id === existing.id ? { ...a, status } : a))
        : [
            {
              id: makeId('att'),
              playerId,
              batchId,
              date,
              status,
              markedBy: currentUser?.id || 'u-c1',
            },
            ...prev.attendance,
          ];

      const updatedUsers =
        !existing && status === 'present'
          ? prev.users.map((u) =>
              u.id === playerId
                ? { ...u, attendanceStreak: (u.attendanceStreak || 0) + 1 }
                : u
            )
          : prev.users;

      return { ...prev, attendance: updatedAttendance, users: updatedUsers };
    });
  };

  const handleMarkFeePaid = (feeId: string) => {
    setState((prev) => ({
      ...prev,
      fees: prev.fees.map((f) =>
        f.id === feeId
          ? {
              ...f,
              status: 'paid',
              paidDate: new Date().toISOString().slice(0, 10),
              receiptNo: `CMR-${Math.floor(100000 + Math.random() * 899999)}`,
            }
          : f
      ),
    }));
  };

  const handleSendFeeReminder = (feeId: string) => {
    const fee = state.fees.find((f) => f.id === feeId);
    if (!fee) return;
    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: makeId('nt'),
          userId: fee.playerId,
          type: 'fee',
          title: `Fee Reminder: ${fee.month}`,
          body: `Friendly reminder: ₹${fee.amount.toLocaleString('en-IN')} academy fee is due (${fee.dueDate}).`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'attendance',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handlePublishNotice = (notice: {
    title: string;
    category: Notice['category'];
    content: string;
    pinned?: boolean;
  }) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notices: [
        {
          id: makeId('n'),
          ...notice,
          date: new Date().toISOString().slice(0, 10),
          authorName: currentUser.name,
          authorRole: currentUser.role,
        },
        ...prev.notices,
      ],
      notifications: [
        {
          id: makeId('nt'),
          userId: 'all',
          type: 'schedule',
          title: notice.title,
          body: `${notice.category}: ${notice.content.slice(0, 90)}`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'notices',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleAddGalleryItem = (item: {
    title: string;
    category: GalleryItem['category'];
    caption: string;
  }) => {
    setState((prev) => ({
      ...prev,
      gallery: [
        {
          id: makeId('g'),
          ...item,
          date: new Date().toISOString().slice(0, 10),
          illustrationType: 'celebration',
        },
        ...prev.gallery,
      ],
    }));
  };

  const handleSendMessage = (threadId: string, text: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      chatMessages: [
        ...prev.chatMessages,
        {
          id: makeId('cm'),
          threadId,
          senderId: currentUser.id,
          senderName: currentUser.name,
          text,
          timestamp: new Date().toISOString(),
        },
      ],
      chatThreads: prev.chatThreads.map((t) =>
        t.id === threadId ? { ...t, lastMessageAt: new Date().toISOString() } : t
      ),
    }));
  };

  const handleStartDirectChat = (targetUserId: string): string => {
    if (!currentUser) return 'th-team-1';
    const existing = state.chatThreads.find(
      (t) =>
        !t.isGroup &&
        t.participantIds.includes(currentUser.id) &&
        t.participantIds.includes(targetUserId)
    );
    if (existing) return existing.id;
    const target = state.users.find((u) => u.id === targetUserId);
    const newId = makeId('th-dm');
    setState((prev) => ({
      ...prev,
      chatThreads: [
        {
          id: newId,
          name: target?.name || 'Direct Chat',
          isGroup: false,
          participantIds: [currentUser.id, targetUserId],
          lastMessageAt: new Date().toISOString(),
        },
        ...prev.chatThreads,
      ],
    }));
    return newId;
  };

  const handleSendFriendRequest = (toId: string) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      friendRequests: [
        {
          id: makeId('fr'),
          fromId: currentUser.id,
          toId,
          status: 'pending',
          createdAt: new Date().toISOString().slice(0, 10),
        },
        ...prev.friendRequests,
      ],
      notifications: [
        {
          id: makeId('nt'),
          userId: toId,
          type: 'friend',
          title: 'New Friend Request',
          body: `${currentUser.name} sent you a teammate request.`,
          createdAt: new Date().toISOString(),
          read: false,
          linkTo: 'community',
        },
        ...prev.notifications,
      ],
    }));
  };

  const handleRespondFriendRequest = (reqId: string, status: 'accepted' | 'declined') => {
    setState((prev) => ({
      ...prev,
      friendRequests: prev.friendRequests.map((fr) =>
        fr.id === reqId ? { ...fr, status } : fr
      ),
    }));
  };

  const handleToggleBlockUser = (targetUserId: string) => {
    if (!currentUser) return;
    setState((prev) => {
      const currentList = prev.blockedUserIds[currentUser.id] || [];
      const next = currentList.includes(targetUserId)
        ? currentList.filter((id) => id !== targetUserId)
        : [...currentList, targetUserId];
      return {
        ...prev,
        blockedUserIds: { ...prev.blockedUserIds, [currentUser.id]: next },
      };
    });
  };

  const handleReportUserOrMessage = (
    targetUserId: string,
    reason: string,
    messageId?: string
  ) => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      moderationReports: [
        {
          id: makeId('rep'),
          reporterId: currentUser.id,
          targetUserId,
          messageId,
          reason,
          createdAt: new Date().toISOString().slice(0, 10),
          status: 'open',
        },
        ...prev.moderationReports,
      ],
    }));
  };

  const handleHideMessage = (messageId: string) => {
    setState((prev) => ({
      ...prev,
      chatMessages: prev.chatMessages.map((m) =>
        m.id === messageId ? { ...m, hiddenByModerator: true } : m
      ),
    }));
  };

  const handleResolveReport = (reportId: string, status: 'resolved' | 'dismissed') => {
    setState((prev) => ({
      ...prev,
      moderationReports: prev.moderationReports.map((r) =>
        r.id === reportId ? { ...r, status } : r
      ),
    }));
  };

  const handleApproveRegistration = (regId: string) => {
    const reg = state.pendingRegistrations.find((r) => r.id === regId);
    if (!reg) return;
    const newPlayerNumber = state.users.filter((u) => u.role === 'player').length + 101;
    const newUser: UserAccount = {
      id: makeId('u-p'),
      academyId: `CC360-P${newPlayerNumber}`,
      name: reg.name,
      email: reg.email || `${reg.name.toLowerCase().replace(/\s+/g, '.')}@cmrschool.demo`,
      role: 'player',
      initials: getInitials(reg.name),
      avatarColor: '#15803D',
      active: true,
      canModerateChat: false,
      canManageFees: false,
      joinedDate: new Date().toISOString().slice(0, 10),
      age: reg.age,
      jerseyNumber: Math.floor(10 + Math.random() * 88),
      playingRole: reg.playingRole,
      battingStyle: 'Right-hand bat',
      bowlingStyle: '—',
      schoolGrade: reg.schoolGrade,
      batchId: reg.preferredBatchId,
      teamId: state.teams[0]?.id || 't-1',
      coachId: 'u-c1',
      guardian: {
        name: reg.guardianName,
        relationship: 'Parent/Guardian',
        phone: reg.guardianPhone,
        email: 'guardian@parent.demo',
        consentSigned: true,
        emergencyNote: 'Protected contact record',
      },
      stats: {
        matches: 0,
        runs: 0,
        highestScore: 0,
        wickets: 0,
        bestBowling: '—',
        catches: 0,
        runOuts: 0,
        stumpings: 0,
        fifties: 0,
        hundreds: 0,
        hatTricks: 0,
        battingAvg: 0,
        strikeRate: 0,
        bowlingEcon: 0,
        motmAwards: 0,
        weeklyRuns: 0,
        weeklyWickets: 0,
        monthlyPoints: 0,
        weeklyPoints: 0,
      },
      earnedBadges: ['rising-star'],
      attendanceStreak: 1,
    };

    setState((prev) => ({
      ...prev,
      users: [...prev.users, newUser],
      pendingRegistrations: prev.pendingRegistrations.map((r) =>
        r.id === regId ? { ...r, status: 'approved' } : r
      ),
    }));
  };

  const handleRejectRegistration = (regId: string) => {
    setState((prev) => ({
      ...prev,
      pendingRegistrations: prev.pendingRegistrations.map((r) =>
        r.id === regId ? { ...r, status: 'rejected' } : r
      ),
    }));
  };

  const handleToggleUserPermission = (
    userId: string,
    field: 'active' | 'canModerateChat' | 'canManageFees'
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, [field]: !u[field] } : u
      ),
    }));
  };

  const handleMarkNotificationRead = (id: string) => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  };

  const handleMarkAllNotificationsRead = () => {
    if (!currentUser) return;
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === currentUser.id || n.userId === 'all' ? { ...n, read: true } : n
      ),
    }));
  };

  if (!currentUser) {
    return (
      <LoginView
        state={state}
        onLogin={handleLogin}
        onRegisterPlayer={handleRegisterPlayer}
      />
    );
  }

  return (
    <>
      <SidebarLayout
        currentUser={currentUser}
        activeRoute={activeRoute}
        unreadNotifications={unreadNotifications}
        demoUsers={demoUsers}
        onNavigate={setActiveRoute}
        onSwitchUser={handleLogin}
        onLogout={handleLogout}
        onOpenArchitecture={() => setShowArchModal(true)}
        onResetDemo={handleResetDemo}
      >
        {(activeRoute === 'dashboard' || activeRoute === 'admin-console') && (
          <>
            {currentUser.role === 'player' && (
              <PlayerDashboard
                player={currentUser}
                state={state}
                onNavigate={setActiveRoute}
                onApplyMatch={handleApplyMatch}
              />
            )}
            {currentUser.role === 'coach' && (
              <CoachDashboard
                coach={currentUser}
                state={state}
                onNavigate={setActiveRoute}
                onAssignPlayerBatchTeam={handleAssignPlayerBatchTeam}
                onCreateBatch={handleCreateBatch}
                onGiveFeedback={handleGiveFeedback}
                onAwardBadge={handleAwardBadge}
                onRecordPerformance={handleRecordPerformance}
                onSetSelectionStatus={handleSetSelectionStatus}
                onSetPlayerOfTheWeek={handleSetPlayerOfTheWeek}
              />
            )}
            {currentUser.role === 'admin' && (
              <AdminDashboard
                admin={currentUser}
                state={state}
                onNavigate={setActiveRoute}
                onApproveRegistration={handleApproveRegistration}
                onRejectRegistration={handleRejectRegistration}
                onToggleUserPermission={handleToggleUserPermission}
                onPublishNotice={handlePublishNotice}
                onResolveReport={handleResolveReport}
              />
            )}
          </>
        )}

        {activeRoute === 'matches' && (
          <MatchesView
            currentUser={currentUser}
            state={state}
            onApplyMatch={handleApplyMatch}
            onSetSelectionStatus={handleSetSelectionStatus}
            onCreateMatch={handleCreateMatch}
          />
        )}

        {activeRoute === 'leaderboard' && (
          <LeaderboardView
            currentUser={currentUser}
            state={state}
            onRecordPerformance={handleRecordPerformance}
          />
        )}

        {activeRoute === 'journey' && (
          <JourneyBadgesView
            mode="journey"
            currentUser={currentUser}
            state={state}
            onAddJourneyEvent={handleAddJourneyEvent}
            onAwardBadge={handleAwardBadge}
          />
        )}

        {activeRoute === 'badges' && (
          <JourneyBadgesView
            mode="badges"
            currentUser={currentUser}
            state={state}
            onAddJourneyEvent={handleAddJourneyEvent}
            onAwardBadge={handleAwardBadge}
          />
        )}

        {activeRoute === 'challenges' && (
          <ChallengeZoneView
            currentUser={currentUser}
            state={state}
            onSubmitChallengeEntry={handleSubmitChallengeEntry}
            onVerifyChallengeEntry={handleVerifyChallengeEntry}
            onCreateChallenge={handleCreateChallenge}
          />
        )}

        {activeRoute === 'community' && (
          <CommunityChatView
            currentUser={currentUser}
            state={state}
            onSendMessage={handleSendMessage}
            onStartDirectChat={handleStartDirectChat}
            onSendFriendRequest={handleSendFriendRequest}
            onRespondFriendRequest={handleRespondFriendRequest}
            onToggleBlockUser={handleToggleBlockUser}
            onReportUserOrMessage={handleReportUserOrMessage}
            onHideMessage={handleHideMessage}
            onResolveReport={handleResolveReport}
          />
        )}

        {activeRoute === 'attendance' && (
          <AttendanceFeesView
            currentUser={currentUser}
            state={state}
            onMarkAttendance={handleMarkAttendance}
            onMarkFeePaid={handleMarkFeePaid}
            onSendFeeReminder={handleSendFeeReminder}
          />
        )}

        {activeRoute === 'notices' && (
          <NoticeGalleryView
            currentUser={currentUser}
            state={state}
            onPublishNotice={handlePublishNotice}
            onAddGalleryItem={handleAddGalleryItem}
          />
        )}

        {activeRoute === 'notifications' && (
          <NotificationsView
            currentUser={currentUser}
            state={state}
            onMarkRead={handleMarkNotificationRead}
            onMarkAllRead={handleMarkAllNotificationsRead}
            onNavigate={setActiveRoute}
          />
        )}
      </SidebarLayout>

      {showArchModal && (
        <SettingsArchitectureModal onClose={() => setShowArchModal(false)} />
      )}
    </>
  );
}
