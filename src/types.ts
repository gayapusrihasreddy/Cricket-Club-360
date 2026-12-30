export type UserRole = 'player' | 'coach' | 'admin';

export type PlayingRole = 'Batter' | 'Bowler' | 'All-rounder' | 'Wicketkeeper';

export type BadgeId =
  | 'rising-star'
  | 'first-match'
  | 'runs-50'
  | 'runs-100'
  | 'hat-trick-hero'
  | 'best-batter'
  | 'best-bowler'
  | 'motm'
  | 'attendance-champion'
  | 'team-player';

export type AppRoute =
  | 'dashboard'
  | 'matches'
  | 'leaderboard'
  | 'journey'
  | 'badges'
  | 'challenges'
  | 'community'
  | 'attendance'
  | 'notices'
  | 'notifications'
  | 'admin-console';

export interface GuardianInfo {
  name: string;
  relationship: string;
  phone: string;
  email: string;
  consentSigned: boolean;
  emergencyNote: string;
}

export interface PlayerStats {
  matches: number;
  runs: number;
  highestScore: number;
  wickets: number;
  bestBowling: string;
  catches: number;
  runOuts: number;
  stumpings: number;
  fifties: number;
  hundreds: number;
  hatTricks: number;
  battingAvg: number;
  strikeRate: number;
  bowlingEcon: number;
  motmAwards: number;
  weeklyRuns: number;
  weeklyWickets: number;
  monthlyPoints: number;
  weeklyPoints: number;
}

export interface CoachFeedback {
  id: string;
  playerId: string;
  coachId: string;
  coachName: string;
  date: string;
  category: 'Batting' | 'Bowling' | 'Fielding' | 'Fitness' | 'Leadership';
  message: string;
  rating: number;
}

export interface UserAccount {
  id: string;
  academyId: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  initials: string;
  avatarColor: string;
  active: boolean;
  canModerateChat: boolean;
  canManageFees: boolean;
  joinedDate: string;
  // Player-specific fields
  age?: number;
  jerseyNumber?: number;
  playingRole?: PlayingRole;
  battingStyle?: string;
  bowlingStyle?: string;
  schoolGrade?: string;
  batchId?: string;
  teamId?: string;
  coachId?: string;
  guardian?: GuardianInfo;
  stats?: PlayerStats;
  earnedBadges?: BadgeId[];
  attendanceStreak?: number;
  // Coach-specific fields
  specialization?: string;
  experienceYears?: number;
  certification?: string;
}

export interface Batch {
  id: string;
  name: string;
  ageGroup: string;
  coachId: string;
  schedule: string;
  days: string[];
  ground: string;
  monthlyFee: number;
  capacity: number;
}

export interface Team {
  id: string;
  name: string;
  shortName: string;
  category: string;
  coachId: string;
  captainId: string;
  played: number;
  won: number;
  lost: number;
  points: number;
  netRunRate: string;
}

export interface MatchApplication {
  playerId: string;
  appliedAt: string;
  status: 'applied' | 'selected' | 'not-selected';
  note?: string;
}

export interface ScorecardBatter {
  playerName: string;
  playerId?: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  howOut: string;
}

export interface ScorecardBowler {
  playerName: string;
  playerId?: string;
  overs: string;
  runs: number;
  wickets: number;
  economy: number;
}

export interface CricketMatch {
  id: string;
  title: string;
  type: 'Tournament' | 'Practice Match' | 'Inter-School' | 'Selection Trial';
  date: string;
  time: string;
  venue: string;
  opponent: string;
  teamId: string;
  format: string;
  status: 'upcoming' | 'completed';
  description: string;
  trialOpen: boolean;
  maxSquad: number;
  applications: MatchApplication[];
  result?: string;
  academyScore?: string;
  opponentScore?: string;
  manOfTheMatchId?: string;
  manOfTheMatchName?: string;
  battingCard?: ScorecardBatter[];
  bowlingCard?: ScorecardBowler[];
}

export interface BadgeDefinition {
  id: BadgeId;
  name: string;
  description: string;
  criteria: string;
  tier: 'Gold' | 'Emerald' | 'Navy' | 'Orange';
  iconName: string;
}

export interface JourneyEvent {
  id: string;
  playerId: string;
  date: string;
  title: string;
  type: 'milestone' | 'match' | 'selection' | 'badge' | 'performance';
  summary: string;
  highlightMetric?: string;
}

export interface ChallengeEntry {
  playerId: string;
  playerName: string;
  value: number;
  unit: string;
  verified: boolean;
  submittedAt: string;
  coachNote?: string;
}

export interface WeeklyChallenge {
  id: string;
  title: string;
  category: 'Batting' | 'Bowling' | 'Fielding' | 'Fitness';
  weekLabel: string;
  dueDate: string;
  target: string;
  unit: string;
  description: string;
  coachId: string;
  entries: ChallengeEntry[];
}

export interface AttendanceRecord {
  id: string;
  playerId: string;
  batchId: string;
  date: string;
  status: 'present' | 'absent' | 'excused';
  markedBy: string;
}

export interface FeeRecord {
  id: string;
  playerId: string;
  batchId: string;
  month: string;
  amount: number;
  dueDate: string;
  status: 'paid' | 'pending' | 'overdue';
  paidDate?: string;
  receiptNo?: string;
}

export interface Notice {
  id: string;
  title: string;
  category: 'Academy' | 'Match Update' | 'Holiday' | 'Tournament' | 'Selection';
  date: string;
  authorName: string;
  authorRole: UserRole;
  content: string;
  pinned?: boolean;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Match Photos' | 'Team Celebrations' | 'Award Ceremony';
  date: string;
  caption: string;
  imageUrl?: string;
  illustrationType?: 'celebration' | 'nets' | 'awards' | 'team-huddle';
}

export interface FriendRequest {
  id: string;
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface ChatThread {
  id: string;
  name: string;
  isGroup: boolean;
  teamId?: string;
  participantIds: string[];
  lastMessageAt: string;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
  flagged?: boolean;
  hiddenByModerator?: boolean;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetUserId: string;
  messageId?: string;
  reason: string;
  createdAt: string;
  status: 'open' | 'resolved' | 'dismissed';
  resolutionNote?: string;
}

export interface NotificationItem {
  id: string;
  userId: string; // 'all' for broadcast
  type:
    | 'friend'
    | 'message'
    | 'match'
    | 'selection'
    | 'schedule'
    | 'feedback'
    | 'achievement'
    | 'fee';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  linkTo: AppRoute;
}

export interface PendingRegistration {
  id: string;
  name: string;
  age: number;
  schoolGrade: string;
  playingRole: PlayingRole;
  guardianName: string;
  guardianPhone: string;
  email: string;
  preferredBatchId: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

export interface PlayerOfTheWeek {
  playerId: string;
  weekLabel: string;
  headline: string;
  coachMessage: string;
  highlights: string[];
}

export interface AcademyState {
  currentUserId: string | null;
  users: UserAccount[];
  batches: Batch[];
  teams: Team[];
  matches: CricketMatch[];
  badges: BadgeDefinition[];
  journeyEvents: JourneyEvent[];
  coachFeedback: CoachFeedback[];
  challenges: WeeklyChallenge[];
  attendance: AttendanceRecord[];
  fees: FeeRecord[];
  notices: Notice[];
  gallery: GalleryItem[];
  friendRequests: FriendRequest[];
  blockedUserIds: Record<string, string[]>;
  chatThreads: ChatThread[];
  chatMessages: ChatMessage[];
  moderationReports: ModerationReport[];
  notifications: NotificationItem[];
  pendingRegistrations: PendingRegistration[];
  playerOfTheWeek: PlayerOfTheWeek;
}
