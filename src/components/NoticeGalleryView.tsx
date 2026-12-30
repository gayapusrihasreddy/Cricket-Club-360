import React, { useState } from 'react';
import { Check, Image as ImageIcon, Megaphone, Pin, Plus, X } from 'lucide-react';
import { AcademyState, GalleryItem, Notice, UserAccount } from '../types';
import { AcademyImage, GalleryCelebrationGraphic } from './CricketAssets';

interface NoticeGalleryViewProps {
  currentUser: UserAccount;
  state: AcademyState;
  onPublishNotice: (notice: {
    title: string;
    category: Notice['category'];
    content: string;
    pinned?: boolean;
  }) => void;
  onAddGalleryItem: (item: {
    title: string;
    category: GalleryItem['category'];
    caption: string;
  }) => void;
}

export function NoticeGalleryView({
  currentUser,
  state,
  onPublishNotice,
  onAddGalleryItem,
}: NoticeGalleryViewProps) {
  const [tab, setTab] = useState<'notices' | 'gallery'>('notices');
  const [noticeFilter, setNoticeFilter] = useState<'All' | Notice['category']>('All');
  const [galleryFilter, setGalleryFilter] = useState<'All' | GalleryItem['category']>('All');
  const [lightbox, setLightbox] = useState<GalleryItem | null>(null);
  const [showNewNotice, setShowNewNotice] = useState(false);
  const [showNewPhoto, setShowNewPhoto] = useState(false);
  const [noticeForm, setNoticeForm] = useState({
    title: '',
    category: 'Academy' as Notice['category'],
    content: '',
    pinned: false,
  });
  const [photoForm, setPhotoForm] = useState({
    title: '',
    category: 'Team Celebrations' as GalleryItem['category'],
    caption: '',
  });
  const [toast, setToast] = useState<string | null>(null);

  const canManage = currentUser.role === 'coach' || currentUser.role === 'admin';
  const filteredNotices = [...state.notices]
    .filter((n) => (noticeFilter === 'All' ? true : n.category === noticeFilter))
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || b.date.localeCompare(a.date));

  const filteredGallery = state.gallery.filter((g) =>
    galleryFilter === 'All' ? true : g.category === galleryFilter
  );

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#0B192C] text-white text-sm px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-400" />
          {toast}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
          <button
            onClick={() => setTab('notices')}
            className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'notices' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" />
            Notice Board
          </button>
          <button
            onClick={() => setTab('gallery')}
            className={`px-4 py-2 text-xs font-semibold rounded-md inline-flex items-center gap-1.5 cursor-pointer ${
              tab === 'gallery' ? 'bg-white text-[#0B192C] shadow-xs' : 'text-slate-600'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            Academy Gallery
          </button>
        </div>

        {canManage &&
          (tab === 'notices' ? (
            <button
              onClick={() => setShowNewNotice(true)}
              className="px-4 py-2.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer w-fit"
            >
              <Plus className="w-4 h-4" />
              Post Announcement
            </button>
          ) : (
            <button
              onClick={() => setShowNewPhoto(true)}
              className="px-4 py-2.5 rounded-lg bg-[#15803D] hover:bg-[#14532D] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer w-fit"
            >
              <Plus className="w-4 h-4" />
              Add Gallery Moment
            </button>
          ))}
      </div>

      {/* NOTICE BOARD */}
      {tab === 'notices' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Academy', 'Match Update', 'Holiday', 'Tournament', 'Selection'] as const).map(
              (cat) => (
                <button
                  key={cat}
                  onClick={() => setNoticeFilter(cat)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer transition-colors ${
                    noticeFilter === cat
                      ? 'bg-[#0B192C] border-[#0B192C] text-white'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="space-y-4">
            {filteredNotices.map((n) => (
              <article
                key={n.id}
                className="bg-white border border-slate-200 rounded-xl p-6"
              >
                <div className="flex items-center justify-between gap-3 text-xs">
                  <span className="font-semibold text-[#15803D]">
                    {n.category} · {n.date} · {n.authorName}
                  </span>
                  {n.pinned && (
                    <span className="inline-flex items-center gap-1 text-[#EA580C] font-semibold">
                      <Pin className="w-3.5 h-3.5" /> Pinned
                    </span>
                  )}
                </div>
                <h3 className="font-display text-xl font-bold text-[#0B192C] mt-1.5">
                  {n.title}
                </h3>
                <p className="text-sm text-slate-700 mt-2 leading-relaxed">{n.content}</p>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* ACADEMY GALLERY */}
      {tab === 'gallery' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(['All', 'Match Photos', 'Team Celebrations', 'Award Ceremony'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setGalleryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
                  galleryFilter === cat
                    ? 'bg-[#0B192C] border-[#0B192C] text-white'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-400'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredGallery.map((item) => (
              <button
                key={item.id}
                onClick={() => setLightbox(item)}
                className="text-left bg-white border border-slate-200 rounded-xl overflow-hidden group cursor-pointer hover:border-[#15803D] transition-colors"
              >
                <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                  {item.imageUrl ? (
                    <AcademyImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  ) : (
                    <GalleryCelebrationGraphic />
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-[#15803D] font-semibold">
                    {item.category} · {item.date}
                  </p>
                  <h3 className="font-display font-bold text-base text-[#0B192C] mt-1">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">{item.caption}</p>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-[#06101D]/85 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[16/10] w-full bg-slate-900">
              {lightbox.imageUrl ? (
                <AcademyImage
                  src={lightbox.imageUrl}
                  alt={lightbox.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <GalleryCelebrationGraphic />
              )}
            </div>
            <div className="p-5 flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#15803D]">
                  {lightbox.category} · {lightbox.date}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0B192C] mt-0.5">
                  {lightbox.title}
                </h3>
                <p className="text-sm text-slate-600 mt-1">{lightbox.caption}</p>
              </div>
              <button
                onClick={() => setLightbox(null)}
                className="p-2 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Notice Modal */}
      {showNewNotice && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">Post New Notice</h3>
              <button onClick={() => setShowNewNotice(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!noticeForm.title.trim()) return;
                onPublishNotice(noticeForm);
                setShowNewNotice(false);
                setNoticeForm({ title: '', category: 'Academy', content: '', pinned: false });
                showToast('Notice posted!');
              }}
              className="space-y-4"
            >
              <input
                required
                value={noticeForm.title}
                onChange={(e) => setNoticeForm({ ...noticeForm, title: e.target.value })}
                placeholder="Notice title..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <select
                value={noticeForm.category}
                onChange={(e) =>
                  setNoticeForm({ ...noticeForm, category: e.target.value as Notice['category'] })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                <option value="Academy">Academy</option>
                <option value="Match Update">Match Update</option>
                <option value="Holiday">Holiday</option>
                <option value="Tournament">Tournament</option>
                <option value="Selection">Selection</option>
              </select>
              <textarea
                required
                rows={4}
                value={noticeForm.content}
                onChange={(e) => setNoticeForm({ ...noticeForm, content: e.target.value })}
                placeholder="Write announcement details..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <label className="flex items-center gap-2 text-xs text-slate-700">
                <input
                  type="checkbox"
                  checked={noticeForm.pinned}
                  onChange={(e) => setNoticeForm({ ...noticeForm, pinned: e.target.checked })}
                />
                Pin to top
              </label>
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#EA580C] text-white text-sm font-semibold cursor-pointer"
              >
                Publish Notice
              </button>
            </form>
          </div>
        </div>
      )}

      {/* New Gallery Item Modal */}
      {showNewPhoto && (
        <div className="fixed inset-0 z-50 bg-[#06101D]/65 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#0B192C]">Add Gallery Highlight</h3>
              <button onClick={() => setShowNewPhoto(false)} className="p-1.5 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!photoForm.title.trim()) return;
                onAddGalleryItem(photoForm);
                setShowNewPhoto(false);
                setPhotoForm({ title: '', category: 'Team Celebrations', caption: '' });
                showToast('Added highlight card to Academy Gallery!');
              }}
              className="space-y-4"
            >
              <input
                required
                value={photoForm.title}
                onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                placeholder="Moment title..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <select
                value={photoForm.category}
                onChange={(e) =>
                  setPhotoForm({
                    ...photoForm,
                    category: e.target.value as GalleryItem['category'],
                  })
                }
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              >
                <option value="Match Photos">Match Photos</option>
                <option value="Team Celebrations">Team Celebrations</option>
                <option value="Award Ceremony">Award Ceremony</option>
              </select>
              <textarea
                required
                rows={3}
                value={photoForm.caption}
                onChange={(e) => setPhotoForm({ ...photoForm, caption: e.target.value })}
                placeholder="Short story or caption..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"
              />
              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#15803D] text-white text-sm font-semibold cursor-pointer"
              >
                Add to Gallery
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
