import React, { useEffect, useState } from 'react';
import {
  Check,
  Clock,
  KeyRound,
  Mail,
  MessageCircle,
  Phone,
  Plus,
  Shield,
  Star,
  Trash2,
} from 'lucide-react';
import { MediaPickerModal } from './MediaLibraryModule';
import {
  BACKEND_MODE,
  phpChangePassword,
  removeAdminReview,
  removeAdminService,
  saveAdminReview,
  saveAdminService,
  saveSiteAndContactSettings,
} from '../../lib/apiClient';
import {
  addAdminUserRecord,
  fetchAdminUsers,
  removeAdminUserRecord,
} from '../../lib/firestoreService';
import {
  MEDIA_ASSETS,
  buildMailtoUrl,
  buildTelUrl,
  buildWhatsAppUrl,
} from '../../data/siteSettings';
import type {
  AdminActivityLog,
  AdminUserRecord,
  MediaFileItem,
  ReviewSummary,
  ServiceItem,
  SiteSettings,
} from '../../types';

const fieldCls =
  'w-full min-h-[42px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]';

// ==========================================
// 1. Services Management Module
// ==========================================
export function ServicesManagerModule({
  services,
  mediaItems,
  onRefresh,
  onNotify,
  onError,
}: {
  services: ServiceItem[];
  mediaItems: MediaFileItem[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [form, setForm] = useState({
    index: '01',
    title: '',
    shortDescription: '',
    details: '',
    deliverablesText: '',
    imageUrl: MEDIA_ASSETS.heroModel as string,
    isOptional: false,
    isPublished: true,
    orderIndex: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.shortDescription.trim()) {
      onError('Service title and short description are required.');
      return;
    }
    try {
      const deliverables = form.deliverablesText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      await saveAdminService(
        {
          index: form.index || String(services.length + 1).padStart(2, '0'),
          title: form.title.trim(),
          shortDescription: form.shortDescription.trim(),
          details: form.details.trim() || form.shortDescription.trim(),
          deliverables,
          imageUrl: form.imageUrl.trim() || MEDIA_ASSETS.studioBts,
          isOptional: form.isOptional,
          isPublished: form.isPublished,
          orderIndex: Number(form.orderIndex) || services.length + 1,
        },
        editingId ?? undefined
      );
      setEditingId(null);
      setForm({
        index: String(services.length + 2).padStart(2, '0'),
        title: '',
        shortDescription: '',
        details: '',
        deliverablesText: '',
        imageUrl: MEDIA_ASSETS.studioBts,
        isOptional: false,
        isPublished: true,
        orderIndex: services.length + 2,
      });
      await onRefresh();
      onNotify(editingId ? 'Service updated.' : 'Service added.');
    } catch {
      onError('Failed to save service.');
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.12em] border-b border-[var(--border-subtle)] pb-3">
          {editingId ? 'Edit Studio Service' : 'Add Studio Service'}
        </h2>
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-[10px] font-semibold uppercase mb-1">Index</label>
            <input
              type="text"
              value={form.index}
              onChange={(e) => setForm({ ...form, index: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div className="col-span-2">
            <label className="block text-[10px] font-semibold uppercase mb-1">Service Title *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className={fieldCls}
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase mb-1">Short Description *</label>
          <textarea
            rows={2}
            required
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className={fieldCls}
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase mb-1">Full Details</label>
          <textarea
            rows={3}
            value={form.details}
            onChange={(e) => setForm({ ...form, details: e.target.value })}
            className={fieldCls}
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase mb-1">
            Key Focus Areas (One per line)
          </label>
          <textarea
            rows={3}
            value={form.deliverablesText}
            onChange={(e) => setForm({ ...form, deliverablesText: e.target.value })}
            placeholder={'Creative direction\nStudio lighting setups\nDigital portfolio book'}
            className={fieldCls}
          />
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase mb-1">Service Image</label>
          <div className="flex gap-2">
            <input
              type="text"
              value={form.imageUrl}
              onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              className={fieldCls}
            />
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="px-3 border border-[var(--border-strong)] text-xs shrink-0"
            >
              Library
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-4 text-xs">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isPublished}
              onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
              className="accent-[var(--accent-primary)]"
            />
            <span>Published</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isOptional}
              onChange={(e) => setForm({ ...form, isOptional: e.target.checked })}
              className="accent-[var(--accent-primary)]"
            />
            <span>Optional category</span>
          </label>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="min-h-[42px] px-5 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{editingId ? 'Update Service' : 'Save Service'}</span>
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2 border border-[var(--border-subtle)] text-xs"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="xl:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.12em] border-b border-[var(--border-subtle)] pb-3 mb-4">
          Managed Services ({services.length})
        </h2>
        {services.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No custom database services added yet. Public pages show the 4 default studio services
            until you add custom records here.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {services.map((s) => (
              <div
                key={s.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-editorial font-bold uppercase">
                    {s.index}. {s.title}
                  </p>
                  <p className="text-[var(--text-muted)] truncate mt-0.5">{s.shortDescription}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(s.id);
                      setForm({
                        index: s.index,
                        title: s.title,
                        shortDescription: s.shortDescription,
                        details: s.details,
                        deliverablesText: (s.deliverables || []).join('\n'),
                        imageUrl: s.imageUrl,
                        isOptional: Boolean(s.isOptional),
                        isPublished: s.isPublished !== false,
                        orderIndex: s.orderIndex ?? 1,
                      });
                    }}
                    className="px-3 py-1.5 border border-[var(--border-subtle)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await removeAdminService(s.id);
                      await onRefresh();
                      onNotify('Service removed.');
                    }}
                    className="p-1.5 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <MediaPickerModal
        open={pickerOpen}
        mediaItems={mediaItems}
        onClose={() => setPickerOpen(false)}
        onSelect={(item) => setForm((f) => ({ ...f, imageUrl: item.url }))}
      />
    </div>
  );
}

// ==========================================
// 2. Reviews & Testimonials Module
// ==========================================
export function ReviewsManagerModule({
  reviews,
  onRefresh,
  onNotify,
  onError,
}: {
  reviews: ReviewSummary[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    author: '',
    date: '',
    summary: '',
    rating: 5,
    isPublished: true,
    orderIndex: 1,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.author.trim() || !form.summary.trim()) {
      onError('Reviewer name and feedback summary are required.');
      return;
    }
    try {
      await saveAdminReview(
        {
          author: form.author.trim(),
          date: form.date.trim() || '2025',
          summary: form.summary.trim(),
          rating: Number(form.rating) || 5,
          isPublished: form.isPublished,
          orderIndex: Number(form.orderIndex) || reviews.length + 1,
        },
        editingId ?? undefined
      );
      setEditingId(null);
      setForm({ author: '', date: '', summary: '', rating: 5, isPublished: true, orderIndex: 1 });
      await onRefresh();
      onNotify(editingId ? 'Review updated.' : 'Review entry saved.');
    } catch {
      onError('Failed to save review.');
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <form
        onSubmit={handleSubmit}
        className="xl:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4"
      >
        <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.12em] border-b border-[var(--border-subtle)] pb-3">
          {editingId ? 'Edit Review Summary' : 'Add Review Summary'}
        </h2>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[10px] font-semibold uppercase mb-1">Reviewer Name *</label>
            <input
              type="text"
              required
              value={form.author}
              onChange={(e) => setForm({ ...form, author: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase mb-1">Date Label</label>
            <input
              type="text"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              placeholder="e.g. March 2025"
              className={fieldCls}
            />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-semibold uppercase mb-1">Rating (1-5)</label>
          <select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}
            className={fieldCls}
          >
            {[5, 4, 3, 2, 1].map((r) => (
              <option key={r} value={r}>
                {r} Stars
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-[10px] font-semibold uppercase mb-1">Feedback Summary *</label>
          <textarea
            rows={3}
            required
            value={form.summary}
            onChange={(e) => setForm({ ...form, summary: e.target.value })}
            className={fieldCls}
          />
        </div>
        <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
          <input
            type="checkbox"
            checked={form.isPublished}
            onChange={(e) => setForm({ ...form, isPublished: e.target.checked })}
            className="accent-[var(--accent-primary)]"
          />
          <span>Published on homepage</span>
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            className="min-h-[42px] px-5 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.16em]"
          >
            {editingId ? 'Update Review' : 'Add Review'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2 border border-[var(--border-subtle)] text-xs"
            >
              Cancel
            </button>
          )}
        </div>
      </form>

      <div className="xl:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.12em] border-b border-[var(--border-subtle)] pb-3 mb-4">
          Managed Reviews ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            No custom review rows in database yet. Homepage shows the 3 supplied listing summaries
            until you manage custom entries here.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)]">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold uppercase flex items-center gap-2">
                    <span>{rev.author}</span>
                    <span className="inline-flex items-center gap-0.5 text-[var(--accent-primary)]">
                      <Star className="w-3 h-3 fill-current" />
                      {rev.rating}
                    </span>
                  </p>
                  <p className="text-[var(--text-muted)] mt-0.5">{rev.summary}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(rev.id);
                      setForm({
                        author: rev.author,
                        date: rev.date,
                        summary: rev.summary,
                        rating: rev.rating,
                        isPublished: rev.isPublished !== false,
                        orderIndex: rev.orderIndex ?? 1,
                      });
                    }}
                    className="px-3 py-1.5 border border-[var(--border-subtle)]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await removeAdminReview(rev.id);
                      await onRefresh();
                      onNotify('Review deleted.');
                    }}
                    className="p-1.5 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// ==========================================
// 3. Centralized Contact Settings Module
// ==========================================
export function ContactSettingsModule({
  settings,
  onRefresh,
  onNotify,
  onError,
}: {
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveSiteAndContactSettings(form);
      await onRefresh();
      onNotify('Contact settings saved and propagated site-wide.');
    } catch {
      onError('Failed to save contact settings.');
    } finally {
      setSaving(false);
    }
  };

  const previewWa = buildWhatsAppUrl(form.whatsappNumber, form.whatsappMessage);
  const previewTel = buildTelUrl(form.phoneNumber);
  const previewMail = buildMailtoUrl(form.email);

  return (
    <form
      onSubmit={handleSave}
      className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start"
    >
      <div className="xl:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-8 space-y-5">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <h2 className="font-editorial text-base font-bold uppercase tracking-[0.1em]">
            Central Contact Settings (Single Source of Truth)
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Updating phone, WhatsApp, email, or social links here automatically updates every CTA,
            header, footer, contact section, and the Floating Contact Widget across the website.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Business Name
            </label>
            <input
              type="text"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Official Email Address
            </label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="zsfilmproduction@gmail.com"
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Phone Number (tel: link)
            </label>
            <input
              type="text"
              value={form.phoneNumber}
              onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
              placeholder="+91 8910459607"
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              WhatsApp Number (wa.me link)
            </label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="+91 8910459607"
              className={fieldCls}
            />
          </div>
        </div>

        <div>
          <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
            Default Pre-Filled WhatsApp Message
          </label>
          <textarea
            rows={2}
            value={form.whatsappMessage}
            onChange={(e) => setForm({ ...form, whatsappMessage: e.target.value })}
            className={fieldCls}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Studio Address
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Operating Hours
            </label>
            <input
              type="text"
              value={form.workingHours}
              onChange={(e) => setForm({ ...form, workingHours: e.target.value })}
              className={fieldCls}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Instagram URL
            </label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              placeholder="https://instagram.com/..."
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Facebook URL
            </label>
            <input
              type="url"
              value={form.facebookUrl}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              placeholder="https://facebook.com/..."
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              YouTube URL
            </label>
            <input
              type="url"
              value={form.youtubeUrl}
              onChange={(e) => setForm({ ...form, youtubeUrl: e.target.value })}
              placeholder="https://youtube.com/..."
              className={fieldCls}
            />
          </div>
          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Google Maps Directions URL
            </label>
            <input
              type="url"
              value={form.googleMapsUrl}
              onChange={(e) => setForm({ ...form, googleMapsUrl: e.target.value })}
              className={fieldCls}
            />
          </div>
        </div>

        <label className="flex items-center justify-between border border-[var(--border-subtle)] p-3.5 text-xs cursor-pointer">
          <div>
            <p className="font-semibold">Show Floating Contact Widget (Bottom-Right)</p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Displays the quick-contact WhatsApp, Call Now, and Email Us widget on all public pages.
            </p>
          </div>
          <input
            type="checkbox"
            checked={form.showFloatingContactWidget}
            onChange={(e) => setForm({ ...form, showFloatingContactWidget: e.target.checked })}
            className="w-4 h-4 accent-[var(--accent-primary)]"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[46px] px-7 py-3 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.2em] inline-flex items-center gap-2"
        >
          <Check className="w-4 h-4" />
          <span>{saving ? 'Saving...' : 'Save Contact Settings'}</span>
        </button>
      </div>

      {/* Live Link Verification Card */}
      <div className="xl:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
        <h3 className="font-editorial text-xs font-bold uppercase tracking-[0.16em] border-b border-[var(--border-subtle)] pb-3">
          Live Contact Action Preview
        </h3>
        <div className="space-y-2.5 text-xs">
          <div className="p-3 border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]">
            <p className="font-semibold flex items-center gap-2 mb-1">
              <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" />
              <span>WhatsApp Click-to-Chat</span>
            </p>
            <p className="text-[11px] text-[var(--text-muted)] break-all">
              {previewWa || 'Not configured'}
            </p>
          </div>
          <div className="p-3 border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]">
            <p className="font-semibold flex items-center gap-2 mb-1">
              <Phone className="w-3.5 h-3.5" />
              <span>Direct Call Link</span>
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">{previewTel || 'Not configured'}</p>
          </div>
          <div className="p-3 border border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]">
            <p className="font-semibold flex items-center gap-2 mb-1">
              <Mail className="w-3.5 h-3.5" />
              <span>Direct Email Link</span>
            </p>
            <p className="text-[11px] text-[var(--text-muted)] break-all">
              {previewMail || 'Not configured'}
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}

// ==========================================
// 4. Security & Account Module
// ==========================================
export function SecurityAccountModule({
  adminEmail,
  activityLogs,
  onNotify,
  onError,
}: {
  adminEmail: string;
  activityLogs: AdminActivityLog[];
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}) {
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [newUid, setNewUid] = useState('');
  const [newEmail, setNewEmail] = useState('');

  // PHP Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  useEffect(() => {
    if (BACKEND_MODE === 'firebase') {
      void fetchAdminUsers().then(setAdminUsers);
    }
  }, []);

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addAdminUserRecord(newUid, newEmail);
      setNewUid('');
      setNewEmail('');
      setAdminUsers(await fetchAdminUsers());
      onNotify('Authorized administrator added.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to add administrator.');
    }
  };

  const handlePhpPasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 10) {
      onError('New password must be at least 10 characters.');
      return;
    }
    try {
      await phpChangePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      onNotify('Administrator password updated securely.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to change password.');
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      <div className="xl:col-span-6 space-y-6">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-3">
          <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
            <Shield className="w-4 h-4" />
            <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.12em]">
              Active Admin Session
            </h2>
          </div>
          <p className="text-xs text-[var(--text-secondary)]">
            Signed in as: <strong className="text-[var(--text-primary)]">{adminEmail}</strong>
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            Active Backend Mode:{' '}
            <strong className="uppercase">{BACKEND_MODE === 'php' ? 'InfinityFree PHP + MySQL' : 'Firebase Firestore + Auth'}</strong>
          </p>
        </div>

        {BACKEND_MODE === 'php' ? (
          <form
            onSubmit={handlePhpPasswordChange}
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4"
          >
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3">
              <KeyRound className="w-4 h-4" />
              <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.12em]">
                Change Admin Password
              </h3>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase mb-1">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={fieldCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase mb-1">
                New Password (min 10 chars)
              </label>
              <input
                type="password"
                required
                minLength={10}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={fieldCls}
              />
            </div>
            <button
              type="submit"
              className="min-h-[42px] px-5 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.16em]"
            >
              Update Password
            </button>
          </form>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
            <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.12em] border-b border-[var(--border-subtle)] pb-3">
              Authorized Studio Administrators
            </h3>
            <form onSubmit={handleAddAdmin} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={newUid}
                onChange={(e) => setNewUid(e.target.value)}
                placeholder="Firebase User UID"
                className={fieldCls}
              />
              <input
                type="email"
                required
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="admin@email.com"
                className={fieldCls}
              />
              <button
                type="submit"
                className="sm:col-span-2 min-h-[40px] bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.14em]"
              >
                Grant Admin Role
              </button>
            </form>
            {adminUsers.length > 0 && (
              <div className="divide-y divide-[var(--border-subtle)] text-xs pt-2">
                {adminUsers.map((u) => (
                  <div key={u.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{u.email}</p>
                      <p className="text-[10px] text-[var(--text-muted)] truncate">UID: {u.id}</p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        await removeAdminUserRecord(u.id);
                        setAdminUsers(await fetchAdminUsers());
                        onNotify('Admin role revoked.');
                      }}
                      className="p-1.5 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Activity Logs */}
      <div className="xl:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6">
        <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-3 mb-4">
          <Clock className="w-4 h-4" />
          <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.12em]">
            Recent Admin Activity Logs
          </h2>
        </div>
        {activityLogs.length === 0 ? (
          <p className="text-xs text-[var(--text-muted)]">
            Admin CMS publications, draft saves, and security events appear here.
          </p>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] text-xs">
            {activityLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold">{log.action}</p>
                  <p className="text-[11px] text-[var(--text-muted)] truncate">
                    {log.target} · by {log.actorEmail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
