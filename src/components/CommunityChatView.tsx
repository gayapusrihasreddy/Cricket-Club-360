import React, { useMemo, useState } from 'react';
import {
  Ban,
  Check,
  EyeOff,
  Flag,
  MessageSquare,
  Search,
  Send,
  ShieldAlert,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { AcademyState, UserAccount } from '../types';
import { AcademyAvatar } from './CricketAssets';

interface CommunityChatViewProps {
  currentUser: UserAccount;
  state: AcademyState;
  onSendMessage: (threadId: string, text: string) => void;
  onStartDirectChat: (targetUserId: string) => string;
  onSendFriendRequest: (toId: string) => void;
  onRespondFriendRequest: (reqId: string, status: 'accepted' | 'declined') => void;
  onToggleBlockUser: (targetUserId: string) => void;
  onReportUserOrMessage: (targetUserId: string, reason: string, messageId?: string) => void;
  onHideMessage: (messageId: string) => void;
  onResolveReport: (reportId: string, status: 'resolved' | 'dismissed') => void;
}

export function CommunityChatView({
  currentUser,
  state,
  onSendMessage,
  onStartDirectChat,
  onSendFriendRequest,
  onRespondFriendRequest,
  onToggleBlockUser,
  onReportUserOrMessage,
  onHideMessage,
  onResolveReport,
}: CommunityChatViewProps) {
  const [tab, setTab] = useState<'chat' | 'members' | 'moderation'>('chat');
  const myThreads = useMemo(
    () =>
      state.chatThreads.filter((t) => t.participantIds.includes(currentUser.id) || currentUser.role === 'admin'),
    [state.chatThreads, currentUser]
  );
  const [activeThreadId, setActiveThreadId] = useState<string>(myThreads[0]?.id || 'th-team-1');
  const [draft, setDraft] = useState('');
  const [memberSearch, setMemberSearch] = useState('');
  const [reportModal, setReportModal] = useState<{
    targetUserId: string;
    messageId?: string;
    targetName: string;
  } | null>(null);
  const [reportReason, setReportReason] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const canModerate = currentUser.canModerateChat || currentUser.role === 'admin';
  const myBlocked = new Set(state.blockedUserIds[currentUser.id] || []);
  const activeThread =
    myThreads.find((t) => t.id === activeThreadId) || myThreads[0];
  const messages = state.chatMessages.filter((m) => m.threadId === activeThread?.id);

  const incomingRequests = state.friendRequests.filter(
    (fr) => fr.toId === currentUser.id && fr.status === 'pending'
  );

  const filteredMembers = state.users
    .filter((u) => u.id !== currentUser.id)
    .filter((u) => {
      const q = memberSearch.trim().toLowerCase();
      if (!q) return true;
      return (
        u.name.toLowerCase().includes(q) ||
        u.academyId.toLowerCase().includes(q) ||
        (u.playingRole || '').toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
      );
    });

  const getFriendshipStatus = (otherId: string) => {
    const req = state.friendRequests.find(
      (fr) =>
        (fr.fromId === currentUser.id && fr.toId === otherId) ||
        (fr.fromId === otherId && fr.toId === currentUser.id)
    );
    return req?.status || 'none';
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const openReportsCount = state.moderationReports.filter((r) => r.status === 'open').length;

  return (
    <div className="space-y-5">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      {/* Safety Notice & Tabs */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          <button
            onClick={() => setTab('chat')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'chat' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Conversations
          </button>
          <button
            onClick={() => setTab('members')}
            className={`px-3.5 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'members' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Friends & Directory
            {incomingRequests.length > 0 && (
              <span className="px-1.5 rounded bg-[#EA580C] text-white text-[10px]">
                {incomingRequests.length}
              </span>
            )}
          </button>
          {canModerate && (
            <button
              onClick={() => setTab('moderation')}
              className={`px-3.5 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
                tab === 'moderation' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              Moderation ({openReportsCount})
            </button>
          )}
        </div>
        <p className="text-xs text-slate-500">
          Supervised Academy-Only Community · Coaches & Admin moderate reported content
        </p>
      </div>

      {/* CHAT TAB */}
      {tab === 'chat' && (
        <div className="bg-white border border-slate-200 rounded-xl overflow-hidden grid md:grid-cols-12 min-h-[520px]">
          {/* Threads list */}
          <div className="md:col-span-4 border-b md:border-b-0 md:border-r border-slate-200 bg-slate-50/60">
            <div className="p-4 border-b border-slate-200">
              <p className="font-display font-bold text-sm text-[#0B192C]">
                Team Groups & Direct Chats
              </p>
            </div>
            <div className="divide-y divide-slate-100">
              {myThreads.map((t) => {
                const isActive = t.id === activeThread?.id;
                const otherParticipant = !t.isGroup
                  ? state.users.find(
                      (u) => t.participantIds.includes(u.id) && u.id !== currentUser.id
                    )
                  : undefined;
                const label = t.isGroup ? t.name : otherParticipant?.name || t.name;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveThreadId(t.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isActive ? 'bg-emerald-50' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <p className="text-sm font-semibold text-[#0B192C] truncate">{label}</p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t.isGroup
                        ? `Group · ${t.participantIds.length} members`
                        : 'Direct Message'}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Active conversation */}
          <div className="md:col-span-8 flex flex-col">
            <div className="px-5 py-3.5 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="font-display font-bold text-base text-[#0B192C]">
                  {activeThread?.isGroup
                    ? activeThread.name
                    : state.users.find(
                        (u) =>
                          activeThread?.participantIds.includes(u.id) && u.id !== currentUser.id
                      )?.name || activeThread?.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeThread?.isGroup
                    ? `${activeThread.participantIds.length} academy members`
                    : 'Private supervised chat'}
                </p>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4 max-h-[380px]">
              {messages.map((m) => {
                const isMine = m.senderId === currentUser.id;
                const isBlocked = myBlocked.has(m.senderId);
                if (m.hiddenByModerator && !canModerate) {
                  return (
                    <div key={m.id} className="text-center text-xs text-slate-400 italic py-1">
                      Message removed by academy moderator.
                    </div>
                  );
                }
                if (isBlocked) {
                  return (
                    <div key={m.id} className="text-center text-xs text-slate-400 italic py-1">
                      Message from blocked member hidden.
                    </div>
                  );
                }
                return (
                  <div
                    key={m.id}
                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                  >
                    <div className="flex items-center gap-2 text-[11px] text-slate-500 mb-1">
                      <span className="font-semibold text-slate-700">{m.senderName}</span>
                      <span>
                        {new Date(m.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <div className="group flex items-center gap-2 max-w-[85%]">
                      <div
                        className={`rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                          m.hiddenByModerator
                            ? 'bg-red-50 text-red-700 border border-red-200 line-through'
                            : isMine
                              ? 'bg-[#0B192C] text-white'
                              : 'bg-slate-100 text-[#0B192C]'
                        }`}
                      >
                        {m.text}
                      </div>
                      {!isMine && !m.hiddenByModerator && (
                        <div className="flex items-center gap-1 opacity-70 hover:opacity-100">
                          <button
                            title="Report message"
                            onClick={() =>
                              setReportModal({
                                targetUserId: m.senderId,
                                messageId: m.id,
                                targetName: m.senderName,
                              })
                            }
                            className="p-1 text-slate-400 hover:text-orange-600 cursor-pointer"
                          >
                            <Flag className="w-3.5 h-3.5" />
                          </button>
                          {canModerate && (
                            <button
                              title="Hide message (Moderator)"
                              onClick={() => {
                                onHideMessage(m.id);
                                showToast('Message hidden by moderator');
                              }}
                              className="p-1 text-slate-400 hover:text-red-600 cursor-pointer"
                            >
                              <EyeOff className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {activeThread && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!draft.trim()) return;
                  onSendMessage(activeThread.id, draft.trim());
                  setDraft('');
                }}
                className="p-3 border-t border-slate-200 flex gap-2"
              >
                <input
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Write a respectful message to teammates..."
                  className="flex-1 px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#15803D]"
                />
                <button
                  type="submit"
                  className="px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  Send
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MEMBERS & FRIENDS TAB */}
      {tab === 'members' && (
        <div className="space-y-6">
          {incomingRequests.length > 0 && (
            <div className="bg-orange-50/70 border border-orange-200 rounded-xl p-5">
              <h3 className="font-display text-base font-bold text-[#0B192C] mb-3">
                Pending Friend Requests ({incomingRequests.length})
              </h3>
              <div className="space-y-3">
                {incomingRequests.map((req) => {
                  const sender = state.users.find((u) => u.id === req.fromId);
                  if (!sender) return null;
                  return (
                    <div
                      key={req.id}
                      className="bg-white border border-slate-200 rounded-lg p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <AcademyAvatar user={sender} size="sm" />
                        <div>
                          <p className="text-sm font-semibold text-[#0B192C]">{sender.name}</p>
                          <p className="text-xs text-slate-500">
                            {sender.playingRole || sender.role} · {sender.academyId}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            onRespondFriendRequest(req.id, 'accepted');
                            showToast(`You are now friends with ${sender.name}!`);
                          }}
                          className="px-3 py-1.5 rounded bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                        >
                          Accept
                        </button>
                        <button
                          onClick={() => {
                            onRespondFriendRequest(req.id, 'declined');
                            showToast('Request declined');
                          }}
                          className="px-3 py-1.5 rounded border border-slate-300 text-xs font-semibold cursor-pointer"
                        >
                          Decline
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
            <div className="relative max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={memberSearch}
                onChange={(e) => setMemberSearch(e.target.value)}
                placeholder="Search academy teammates, coaches, IDs..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMembers.map((m) => {
                const status = getFriendshipStatus(m.id);
                const isBlocked = myBlocked.has(m.id);
                return (
                  <div
                    key={m.id}
                    className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <AcademyAvatar user={m} size="md" />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-[#0B192C] truncate">{m.name}</p>
                        <p className="text-xs text-slate-500 capitalize">
                          {m.playingRole || m.role} · {m.academyId}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                      <button
                        onClick={() => {
                          const threadId = onStartDirectChat(m.id);
                          setActiveThreadId(threadId);
                          setTab('chat');
                        }}
                        className="px-2.5 py-1.5 rounded bg-[#0B192C] text-white text-xs font-semibold cursor-pointer"
                      >
                        Message
                      </button>

                      {status === 'accepted' ? (
                        <span className="px-2 py-1.5 text-xs font-semibold text-[#15803D]">
                          Teammate
                        </span>
                      ) : status === 'pending' ? (
                        <span className="px-2 py-1.5 text-xs font-semibold text-[#EA580C]">
                          Pending
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            onSendFriendRequest(m.id);
                            showToast(`Friend request sent to ${m.name}`);
                          }}
                          className="px-2.5 py-1.5 rounded border border-emerald-200 bg-emerald-50 text-[#15803D] text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <UserPlus className="w-3 h-3" />
                          Add Friend
                        </button>
                      )}

                      <button
                        onClick={() => {
                          onToggleBlockUser(m.id);
                          showToast(isBlocked ? `Unblocked ${m.name}` : `Blocked ${m.name}`);
                        }}
                        className="ml-auto p-1.5 rounded text-slate-400 hover:text-red-600 cursor-pointer"
                        title={isBlocked ? 'Unblock user' : 'Block user'}
                      >
                        <Ban className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* MODERATION TAB */}
      {tab === 'moderation' && canModerate && (
        <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="font-display text-lg font-bold text-[#0B192C]">
            Coach & Admin Safety Moderation Queue
          </h3>
          {state.moderationReports.length === 0 ? (
            <p className="text-sm text-slate-500">All clear — no reports pending.</p>
          ) : (
            state.moderationReports.map((rep) => {
              const target = state.users.find((u) => u.id === rep.targetUserId);
              const reporter = state.users.find((u) => u.id === rep.reporterId);
              return (
                <div
                  key={rep.id}
                  className="p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-xs text-slate-500">
                      {rep.createdAt} · Reported by {reporter?.name || 'Member'} · Status:{' '}
                      <span className="font-semibold capitalize text-[#0B192C]">{rep.status}</span>
                    </p>
                    <p className="font-semibold text-sm text-[#0B192C] mt-1">
                      Regarding: {target?.name}
                    </p>
                    <p className="text-sm text-slate-600 mt-1">{rep.reason}</p>
                  </div>
                  {rep.status === 'open' && (
                    <div className="flex gap-2 shrink-0">
                      <button
                        onClick={() => {
                          onResolveReport(rep.id, 'resolved');
                          showToast('Report resolved');
                        }}
                        className="px-3 py-1.5 rounded bg-[#15803D] text-white text-xs font-semibold cursor-pointer"
                      >
                        Mark Resolved
                      </button>
                      <button
                        onClick={() => {
                          onResolveReport(rep.id, 'dismissed');
                          showToast('Report dismissed');
                        }}
                        className="px-3 py-1.5 rounded border border-slate-300 text-xs font-semibold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Report Modal */}
      {reportModal && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">
                Report to Coach / Admin
              </h3>
              <button
                onClick={() => setReportModal(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-3">
              Member: <span className="font-semibold text-[#0B192C]">{reportModal.targetName}</span>
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!reportReason.trim()) return;
                onReportUserOrMessage(
                  reportModal.targetUserId,
                  reportReason.trim(),
                  reportModal.messageId
                );
                setReportReason('');
                setReportModal(null);
                showToast('Report submitted for coach review.');
              }}
              className="space-y-4"
            >
              <textarea
                required
                rows={3}
                value={reportReason}
                onChange={(e) => setReportReason(e.target.value)}
                placeholder="Explain what happened so academy staff can review safely..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#EA580C] text-white text-sm font-semibold hover:bg-[#C2410C] cursor-pointer"
              >
                Submit Confidential Report
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
