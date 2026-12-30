import React, { useState } from 'react';
import {
  Award,
  CalendarCheck,
  Crown,
  Flag,
  Star,
  Target,
  TrendingUp,
  Trophy,
  Users,
  Zap,
} from 'lucide-react';
import { BadgeDefinition, UserAccount } from '../types';

export function ClubCrest({ className = 'w-9 h-9' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="Cricket Club 360 Crest"
    >
      <path
        d="M32 4L54 12V30C54 44.5 44.2 54.8 32 60C19.8 54.8 10 44.5 10 30V12L32 4Z"
        fill="#0B192C"
        stroke="#F97316"
        strokeWidth="2.5"
      />
      <path
        d="M32 9L49 15.2V29.5C49 41.2 41.5 49.6 32 54C22.5 49.6 15 41.2 15 29.5V15.2L32 9Z"
        fill="#15803D"
      />
      {/* Crossed willow bats */}
      <path
        d="M22 44L41 19"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M42 44L23 19"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {/* Stitched cricket ball */}
      <circle cx="32" cy="31" r="7.5" fill="#EA580C" stroke="#FFFFFF" strokeWidth="1.6" />
      <path
        d="M27.5 26.5C30 29 30 33 27.5 35.5M36.5 26.5C34 29 34 33 36.5 35.5"
        stroke="#FFFFFF"
        strokeWidth="1.2"
        strokeDasharray="2 1.5"
      />
      {/* Base stumps */}
      <rect x="27" y="42" width="1.8" height="7" rx="0.9" fill="#FCD34D" />
      <rect x="31.1" y="41" width="1.8" height="8" rx="0.9" fill="#FCD34D" />
      <rect x="35.2" y="42" width="1.8" height="7" rx="0.9" fill="#FCD34D" />
    </svg>
  );
}

export function AcademyAvatar({
  user,
  size = 'md',
  className = '',
}: {
  user: Pick<UserAccount, 'name' | 'avatarUrl' | 'initials' | 'avatarColor'>;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-xs'
      : size === 'lg'
        ? 'w-14 h-14 text-lg'
        : size === 'xl'
          ? 'w-20 h-20 text-2xl'
          : 'w-10 h-10 text-sm';

  if (user.avatarUrl && !failed) {
    return (
      <img
        src={user.avatarUrl}
        alt={user.name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-xl object-cover object-top shrink-0 bg-slate-200 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-xl flex items-center justify-center font-display font-bold text-white shrink-0 select-none ${className}`}
      style={{ backgroundColor: user.avatarColor || '#0B192C' }}
      aria-label={user.name}
    >
      {user.initials}
    </div>
  );
}

export function AcademyImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={className}
      />
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#0B192C] via-[#122640] to-[#14532D] text-white p-6 text-center ${className}`}
    >
      <ClubCrest className="w-12 h-12 mb-3 opacity-90" />
      <p className="font-display font-semibold text-sm tracking-tight">
        {fallbackTitle || alt}
      </p>
      <p className="text-xs text-white/70 mt-1">CMR School, Kundapally</p>
    </div>
  );
}

export function BadgeGlyph({
  iconName,
  className = 'w-5 h-5',
}: {
  iconName: BadgeDefinition['iconName'];
  className?: string;
}) {
  switch (iconName) {
    case 'star':
      return <Star className={className} />;
    case 'flag':
      return <Flag className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'crown':
      return <Crown className={className} />;
    case 'zap':
      return <Zap className={className} />;
    case 'trending-up':
      return <TrendingUp className={className} />;
    case 'target':
      return <Target className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'calendar-check':
      return <CalendarCheck className={className} />;
    case 'users':
      return <Users className={className} />;
    default:
      return <Award className={className} />;
  }
}

export function GalleryCelebrationGraphic() {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#0B192C] via-[#102944] to-[#14532D] flex items-center justify-center p-6 relative overflow-hidden">
      <svg viewBox="0 0 320 200" className="w-full h-full max-w-[300px]" aria-hidden="true">
        <defs>
          <linearGradient id="pitchArc" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#16A34A" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#0B192C" stopOpacity="0" />
          </linearGradient>
        </defs>
        <ellipse cx="160" cy="180" rx="150" ry="60" fill="url(#pitchArc)" />
        {/* Wickets */}
        <rect x="142" y="96" width="5" height="62" rx="2.5" fill="#FDE68A" />
        <rect x="157" y="96" width="5" height="62" rx="2.5" fill="#FDE68A" />
        <rect x="172" y="96" width="5" height="62" rx="2.5" fill="#FDE68A" />
        <rect x="140" y="91" width="18" height="4" rx="2" fill="#F59E0B" />
        <rect x="160" y="91" width="18" height="4" rx="2" fill="#F59E0B" />
        {/* Trophy arc */}
        <path d="M90 120 Q160 22 230 120" stroke="#F97316" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
        <circle cx="230" cy="120" r="8" fill="#EA580C" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="160" cy="48" r="14" fill="#F59E0B" fillOpacity="0.2" stroke="#FCD34D" strokeWidth="2" />
        <path d="M160 40L162.5 45.2L168 46L164 50L165 55.5L160 52.8L155 55.5L156 50L152 46L157.5 45.2L160 40Z" fill="#FCD34D" />
        <text x="160" y="182" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="600" fontFamily="Outfit, sans-serif">
          CMR Cricket Club 360 · Champions
        </text>
      </svg>
    </div>
  );
}
