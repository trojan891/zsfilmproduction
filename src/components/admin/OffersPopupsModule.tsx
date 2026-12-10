import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  Eye,
  Monitor,
  Plus,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { PopupModalCard } from '../PopupRenderer';
import { MediaPickerModal } from './MediaLibraryModule';
import { DEFAULT_POPUP_TEMPLATES } from '../../data/defaultCmsConfig';
import { buildWhatsAppUrl } from '../../data/siteSettings';
import {
  computeEffectivePopupStatus,
  formatIstNowLabel,
  validatePopupSchedule,
} from '../../lib/popupSchedule';
import { removeAdminPopup, saveAdminPopup } from '../../lib/apiClient';
import type {
  MediaFileItem,
  PopupAnimation,
  PopupDeviceTarget,
  PopupDimension,
  PopupFrequency,
  PopupStatus,
  PopupTemplateId,
  PopupTriggerType,
  PromotionalPopup,
  SiteSettings,
} from '../../types';

const TARGET_PAGE_OPTIONS = [
  { value: 'all', label: 'All Public Pages' },
  { value: '/', label: 'Home (/)' },
  { value: '/about', label: 'About Us' },
  { value: '/models', label: 'Models' },
  { value: '/services', label: 'Services' },
  { value: '/portfolio', label: 'Portfolio' },
  { value: '/casting', label: 'Casting' },
  { value: '/contact', label: 'Contact' },
];

interface OffersPopupsModuleProps {
  popups: PromotionalPopup[];
  mediaItems: MediaFileItem[];
  settings: SiteSettings;
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export function OffersPopupsModule({
  popups,
  mediaItems,
  settings,
  onRefresh,
  onNotify,
  onError,
}: OffersPopupsModuleProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<Omit<PromotionalPopup, 'id' | 'createdAt' | 'updatedAt'>>(() => ({
    ...DEFAULT_POPUP_TEMPLATES[0],
    ctaLink: buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage) || '/contact',
  }));
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [pickerTarget, setPickerTarget] = useState<'desktop' | 'mobile' | null>(null);
  const [saving, setSaving] = useState(false);

  const analytics = useMemo(() => {
    const now = Date.now();
    const totalImpressions = popups.reduce((s, p) => s + (p.impressions || 0), 0);
    const totalClicks = popups.reduce((s, p) => s + (p.ctaClicks || 0), 0);
    const totalDismissals = popups.reduce((s, p) => s + (p.dismissals || 0), 0);
    const activeCount = popups.filter((p) => computeEffectivePopupStatus(p, now) === 'Active').length;
    const ctr = totalImpressions > 0 ? ((totalClicks / totalImpressions) * 100).toFixed(1) : '0.0';
    return { totalImpressions, totalClicks, totalDismissals, activeCount, ctr };
  }, [popups]);

  const loadTemplatePreset = (templateIndex: number) => {
    const preset = DEFAULT_POPUP_TEMPLATES[templateIndex] || DEFAULT_POPUP_TEMPLATES[0];
    setEditingId(null);
    setForm({
      ...preset,
      ctaLink:
        templateIndex === 0
          ? buildWhatsAppUrl(settings.whatsappNumber, settings.whatsappMessage) || '/contact'
          : preset.ctaLink,
      enabled: false,
      status: 'Draft',
      impressions: 0,
      ctaClicks: 0,
      dismissals: 0,
    });
    onNotify(`Loaded "${preset.name}" into editor as Draft.`);
  };

  const toggleTargetPage = (pageVal: string) => {
    setForm((prev) => {
      if (pageVal === 'all') {
        return { ...prev, targetPages: ['all'] };
      }
      const withoutAll = prev.targetPages.filter((p) => p !== 'all');
      const exists = withoutAll.includes(pageVal);
      const next = exists ? withoutAll.filter((p) => p !== pageVal) : [...withoutAll, pageVal];
      return { ...prev, targetPages: next.length ? next : ['all'] };
    });
  };

  const handleSave = async (mode: 'draft' | 'publish' | 'schedule') => {
    if (!form.name.trim() || !form.heading.trim() || !form.ctaLabel.trim()) {
      onError('Popup name, heading, and CTA button text are required.');
      return;
    }

    const scheduleErr = validatePopupSchedule(form);
    if (scheduleErr) {
      onError(scheduleErr);
      return;
    }

    let nextStatus: PopupStatus = form.status;
    let nextEnabled = form.enabled;
    if (mode === 'draft') {
      nextStatus = 'Draft';
      nextEnabled = false;
    } else if (mode === 'publish') {
      nextEnabled = true;
      nextStatus = computeEffectivePopupStatus({ ...form, id: 'tmp', enabled: true, status: 'Active' });
    } else if (mode === 'schedule') {
      if (!form.startDate) {
        onError('Select a Start Date in IST (Asia/Kolkata) to schedule this popup.');
        return;
      }
      nextEnabled = true;
      nextStatus = computeEffectivePopupStatus({ ...form, id: 'tmp', enabled: true, status: 'Scheduled' });
    }

    setSaving(true);
    try {
      await saveAdminPopup({ ...form, enabled: nextEnabled, status: nextStatus }, editingId ?? undefined);
      await onRefresh();
      onNotify(
        mode === 'draft'
          ? 'Promotional popup saved as Draft.'
          : mode === 'schedule'
            ? 'Promotional popup scheduled (Asia/Kolkata IST).'
            : 'Promotional popup published and active.'
      );
      if (!editingId) {
        setForm({ ...form, enabled: nextEnabled, status: nextStatus });
      }
    } catch {
      onError('Failed to save promotional popup.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickToggle = async (popup: PromotionalPopup) => {
    const nextEnabled = !popup.enabled;
    const nextStatus: PopupStatus = nextEnabled
      ? computeEffectivePopupStatus({ ...popup, enabled: true, status: 'Active' })
      : 'Disabled';
    try {
      const { id, createdAt: _c, updatedAt: _u, ...rest } = popup;
      await saveAdminPopup({ ...rest, enabled: nextEnabled, status: nextStatus }, id);
      await onRefresh();
      onNotify(nextEnabled ? `Enabled "${popup.name}".` : `Disabled "${popup.name}".`);
    } catch {
      onError('Could not update popup state.');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await removeAdminPopup(id);
      if (editingId === id) setEditingId(null);
      await onRefresh();
      onNotify('Promotional popup deleted.');
    } catch {
      onError('Failed to delete popup.');
    }
  };

  const fieldCls =
    'w-full min-h-[40px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]';

  return (
    <div className="space-y-6">
      {/* Analytics Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
        {[
          { label: 'Total Popups', value: popups.length },
          { label: 'Active Now (IST)', value: analytics.activeCount },
          { label: 'Impressions', value: analytics.totalImpressions },
          { label: 'CTA Clicks', value: analytics.totalClicks },
          { label: 'Click-Through Rate', value: `${analytics.ctr}%` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4"
          >
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent-kicker)] mb-1.5">
              {stat.label}
            </p>
            <p className="font-editorial text-2xl font-black tabular-nums">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Template Quick-Start Bar */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-kicker)] flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Luxury Fashion Popup Templates</span>
          </p>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Templates load as unpublished Drafts so unapproved offers never display publicly until you activate them. Current IST: {formatIstNowLabel()}.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => loadTemplatePreset(0)}
            className="px-3.5 py-2 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[var(--accent-primary)] hover:text-white"
          >
            + Template 1: Editorial Split
          </button>
          <button
            type="button"
            onClick={() => loadTemplatePreset(1)}
            className="px-3.5 py-2 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[var(--accent-primary)] hover:text-white"
          >
            + Template 2: Minimal Center
          </button>
          <button
            type="button"
            onClick={() => loadTemplatePreset(2)}
            className="px-3.5 py-2 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.12em] hover:bg-[var(--accent-primary)] hover:text-white"
          >
            + Template 3: Cinematic Campaign
          </button>
        </div>
      </div>

      {/* Builder + Live Preview Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Editor Form */}
        <div className="xl:col-span-6 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <h2 className="font-editorial text-sm font-bold uppercase tracking-[0.12em]">
              {editingId ? 'Edit Promotional Popup' : 'Create Promotional Popup'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={() => loadTemplatePreset(0)}
                className="text-xs underline text-[var(--accent-kicker)]"
              >
                New Blank Draft
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Internal Campaign Name *
              </label>
              <input
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Visual Template
              </label>
              <select
                value={form.template}
                onChange={(e) => {
                  const t = e.target.value as PopupTemplateId;
                  setForm({
                    ...form,
                    template: t,
                    backgroundColor: t === 'minimal-center' ? '#E5E4DF' : '#080808',
                    textColor: t === 'minimal-center' ? '#080808' : '#FFFFFF',
                  });
                }}
                className={fieldCls}
              >
                <option value="editorial-split">Template 1 — Luxury Editorial Split</option>
                <option value="minimal-center">Template 2 — Minimal Warm Off-White</option>
                <option value="cinematic-campaign">Template 3 — Cinematic Campaign</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Kicker / Badge Label
              </label>
              <input
                type="text"
                value={form.badgeText}
                onChange={(e) => setForm({ ...form, badgeText: e.target.value })}
                placeholder="SPECIAL OFFER"
                className={fieldCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Discount Badge (Optional)
              </label>
              <input
                type="text"
                value={form.discountBadge}
                onChange={(e) => setForm({ ...form, discountBadge: e.target.value })}
                placeholder="e.g. 20% OFF"
                className={fieldCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Main Headline *
            </label>
            <input
              type="text"
              value={form.heading}
              onChange={(e) => setForm({ ...form, heading: e.target.value })}
              className={fieldCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Subheading
              </label>
              <input
                type="text"
                value={form.subheading}
                onChange={(e) => setForm({ ...form, subheading: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Promo Code (Optional)
              </label>
              <input
                type="text"
                value={form.promoCode}
                onChange={(e) => setForm({ ...form, promoCode: e.target.value.toUpperCase() })}
                placeholder="ZSFILM20"
                className={fieldCls}
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
              Offer Description
            </label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className={fieldCls}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                CTA Button Text *
              </label>
              <input
                type="text"
                value={form.ctaLabel}
                onChange={(e) => setForm({ ...form, ctaLabel: e.target.value })}
                className={fieldCls}
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-[10px] font-semibold uppercase tracking-[0.16em]">
                  CTA Destination *
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      ctaLink: buildWhatsAppUrl(
                        settings.whatsappNumber,
                        settings.whatsappMessage
                      ),
                    })
                  }
                  className="text-[10px] underline text-[var(--accent-kicker)]"
                >
                  Use WhatsApp
                </button>
              </div>
              <input
                type="text"
                value={form.ctaLink}
                onChange={(e) => setForm({ ...form, ctaLink: e.target.value })}
                placeholder="/contact or https://wa.me/..."
                className={fieldCls}
              />
            </div>
          </div>

          {/* Images */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Desktop Image
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={form.imageUrl}
                  onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                  className={fieldCls}
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget('desktop')}
                  className="px-2.5 border border-[var(--border-strong)] text-[11px] shrink-0"
                >
                  Pick
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                Mobile Image (Optional)
              </label>
              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={form.mobileImageUrl}
                  onChange={(e) => setForm({ ...form, mobileImageUrl: e.target.value })}
                  className={fieldCls}
                />
                <button
                  type="button"
                  onClick={() => setPickerTarget('mobile')}
                  className="px-2.5 border border-[var(--border-strong)] text-[11px] shrink-0"
                >
                  Pick
                </button>
              </div>
            </div>
          </div>

          {/* Styling & Animation */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1">
                Bg Color
              </label>
              <input
                type="color"
                value={form.backgroundColor || '#080808'}
                onChange={(e) => setForm({ ...form, backgroundColor: e.target.value })}
                className="w-full h-9 border border-[var(--border-subtle)] cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1">
                Text Color
              </label>
              <input
                type="color"
                value={form.textColor || '#FFFFFF'}
                onChange={(e) => setForm({ ...form, textColor: e.target.value })}
                className="w-full h-9 border border-[var(--border-subtle)] cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1">
                Size
              </label>
              <select
                value={form.dimension}
                onChange={(e) => setForm({ ...form, dimension: e.target.value as PopupDimension })}
                className={fieldCls}
              >
                <option value="compact">Compact</option>
                <option value="standard">Standard</option>
                <option value="wide">Wide</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.14em] mb-1">
                Animation
              </label>
              <select
                value={form.animation}
                onChange={(e) => setForm({ ...form, animation: e.target.value as PopupAnimation })}
                className={fieldCls}
              >
                <option value="scale">Scale</option>
                <option value="fade">Fade</option>
                <option value="slide-up">Slide Up</option>
              </select>
            </div>
          </div>

          {/* IST Schedule Section */}
          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-kicker)] flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Scheduling &amp; Auto-Expiration (Asia/Kolkata IST)</span>
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase mb-1">Start Date</label>
                <input
                  type="date"
                  value={form.startDate}
                  onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                  className={fieldCls}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase mb-1">Start Time</label>
                <input
                  type="time"
                  value={form.startTime}
                  onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                  className={fieldCls}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase mb-1">End Date</label>
                <input
                  type="date"
                  value={form.endDate}
                  onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                  className={fieldCls}
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase mb-1">End Time</label>
                <input
                  type="time"
                  value={form.endTime}
                  onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                  className={fieldCls}
                />
              </div>
            </div>
            <div className="flex flex-wrap gap-4 text-xs">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showCountdown}
                  onChange={(e) => setForm({ ...form, showCountdown: e.target.checked })}
                  className="accent-[var(--accent-primary)]"
                />
                <span>Show real countdown timer (requires End Date)</span>
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.showCloseButton}
                  onChange={(e) => setForm({ ...form, showCloseButton: e.target.checked })}
                  className="accent-[var(--accent-primary)]"
                />
                <span>Show close button</span>
              </label>
            </div>
          </div>

          {/* Display & Targeting Rules */}
          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-kicker)] flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              <span>Display Rules &amp; Targeting</span>
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[10px] uppercase mb-1">Trigger</label>
                <select
                  value={form.triggerType}
                  onChange={(e) =>
                    setForm({ ...form, triggerType: e.target.value as PopupTriggerType })
                  }
                  className={fieldCls}
                >
                  <option value="delay">Time Delay</option>
                  <option value="scroll">Scroll %</option>
                  <option value="immediate">On Load</option>
                </select>
              </div>
              {form.triggerType === 'delay' && (
                <div>
                  <label className="block text-[10px] uppercase mb-1">Delay (sec)</label>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    value={form.triggerDelaySeconds}
                    onChange={(e) =>
                      setForm({ ...form, triggerDelaySeconds: Number(e.target.value) })
                    }
                    className={fieldCls}
                  />
                </div>
              )}
              {form.triggerType === 'scroll' && (
                <div>
                  <label className="block text-[10px] uppercase mb-1">Scroll (%)</label>
                  <input
                    type="number"
                    min={5}
                    max={95}
                    value={form.triggerScrollPercent}
                    onChange={(e) =>
                      setForm({ ...form, triggerScrollPercent: Number(e.target.value) })
                    }
                    className={fieldCls}
                  />
                </div>
              )}
              <div>
                <label className="block text-[10px] uppercase mb-1">Device</label>
                <select
                  value={form.deviceTarget}
                  onChange={(e) =>
                    setForm({ ...form, deviceTarget: e.target.value as PopupDeviceTarget })
                  }
                  className={fieldCls}
                >
                  <option value="all">All Devices</option>
                  <option value="desktop">Desktop Only</option>
                  <option value="mobile">Mobile Only</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase mb-1">Frequency</label>
                <select
                  value={form.frequency}
                  onChange={(e) =>
                    setForm({ ...form, frequency: e.target.value as PopupFrequency })
                  }
                  className={fieldCls}
                >
                  <option value="session">Once / Session</option>
                  <option value="daily">Once / Day</option>
                  <option value="every_visit">Every Visit</option>
                </select>
              </div>
              <div>
                <label className="block text-[10px] uppercase mb-1">Priority (1=Top)</label>
                <input
                  type="number"
                  min={1}
                  max={100}
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
                  className={fieldCls}
                />
              </div>
            </div>

            <div>
              <p className="text-[10px] uppercase mb-1.5">Target Pages</p>
              <div className="flex flex-wrap gap-1.5">
                {TARGET_PAGE_OPTIONS.map((opt) => {
                  const selected = form.targetPages.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleTargetPage(opt.value)}
                      className={`px-2.5 py-1 border text-[11px] ${
                        selected
                          ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                          : 'border-[var(--border-subtle)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Save / Schedule / Publish Actions */}
          <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('draft')}
              className="min-h-[42px] px-4 py-2 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Save Draft
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('schedule')}
              className="min-h-[42px] px-4 py-2 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Schedule (IST)
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => void handleSave('publish')}
              className="min-h-[42px] px-5 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{editingId ? 'Update & Publish Now' : 'Publish Immediately'}</span>
            </button>
          </div>
        </div>

        {/* Live Desktop & Mobile Preview */}
        <div className="xl:col-span-6 space-y-6">
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="inline-flex items-center gap-2 font-editorial text-xs font-bold uppercase tracking-[0.14em]">
                <Eye className="w-4 h-4" />
                <span>Live Interactive Popup Preview</span>
              </span>
              <div className="inline-flex border border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`px-3 py-1.5 text-xs inline-flex items-center gap-1 ${
                    previewDevice === 'desktop'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span>Desktop</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`px-3 py-1.5 text-xs inline-flex items-center gap-1 ${
                    previewDevice === 'mobile'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            </div>

            <div className="bg-[#121212] p-4 sm:p-6 flex items-center justify-center min-h-[440px] overflow-x-auto">
              <div className={previewDevice === 'mobile' ? 'w-[340px]' : 'w-full flex justify-center'}>
                <PopupModalCard
                  popup={{ ...form, id: editingId || 'preview' }}
                  isMobileViewport={previewDevice === 'mobile'}
                  previewMode
                  onClose={() => undefined}
                />
              </div>
            </div>
          </div>

          {/* Existing Popups Table with Analytics */}
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.12em] inline-flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                <span>Saved Offers &amp; Analytics ({popups.length})</span>
              </h3>
            </div>

            {popups.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No promotional popups created yet. Choose one of the 3 templates above to create a
                draft or publish a live campaign.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {popups.map((p) => {
                  const effectiveStatus = computeEffectivePopupStatus(p);
                  const ctr =
                    p.impressions > 0 ? ((p.ctaClicks / p.impressions) * 100).toFixed(1) : '0.0';
                  return (
                    <div
                      key={p.id}
                      className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="font-bold uppercase tracking-[0.06em]">{p.name}</p>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] border ${
                              effectiveStatus === 'Active'
                                ? 'bg-emerald-600 text-white border-emerald-600'
                                : effectiveStatus === 'Scheduled'
                                  ? 'bg-blue-600 text-white border-blue-600'
                                  : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                            }`}
                          >
                            {effectiveStatus}
                          </span>
                          <span className="text-[10px] text-[var(--text-muted)]">
                            Priority #{p.priority}
                          </span>
                        </div>
                        <p className="text-[11px] text-[var(--text-muted)] tabular-nums">
                          Impressions: {p.impressions} · Clicks: {p.ctaClicks} · Dismissed:{' '}
                          {p.dismissals} · CTR: {ctr}%
                        </p>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(p.id);
                            const { id: _id, createdAt: _c, updatedAt: _u, ...rest } = p;
                            setForm(rest);
                          }}
                          className="px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleQuickToggle(p)}
                          className="px-3 py-1.5 border border-[var(--border-subtle)] hover:border-[var(--border-strong)]"
                        >
                          {p.enabled ? 'Disable' : 'Enable'}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDelete(p.id)}
                          aria-label={`Delete ${p.name}`}
                          className="p-1.5 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <MediaPickerModal
        open={pickerTarget !== null}
        mediaItems={mediaItems}
        onClose={() => setPickerTarget(null)}
        onSelect={(item) => {
          if (pickerTarget === 'desktop') setForm((f) => ({ ...f, imageUrl: item.url }));
          if (pickerTarget === 'mobile') setForm((f) => ({ ...f, mobileImageUrl: item.url }));
        }}
      />
    </div>
  );
}
