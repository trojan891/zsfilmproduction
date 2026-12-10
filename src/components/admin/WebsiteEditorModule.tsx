import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Globe,
  GripVertical,
  History,
  Image as ImageIcon,
  Layers,
  Loader2,
  Monitor,
  Redo2,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Upload,
  X,
} from 'lucide-react';
import { CmsEditorProvider, type SelectedCmsTarget } from '../../context/CmsEditorContext';
import { Layout } from '../Layout';
import { HomePage } from '../../pages/HomePage';
import { AboutPage } from '../../pages/AboutPage';
import { ModelsPage } from '../../pages/ModelsPage';
import { ServicesPage } from '../../pages/ServicesPage';
import { PortfolioPage } from '../../pages/PortfolioPage';
import { CastingPage } from '../../pages/CastingPage';
import { ContactPage } from '../../pages/ContactPage';
import { MediaPickerModal } from './MediaLibraryModule';
import {
  DEFAULT_CMS_CONFIG,
  cloneCmsConfig,
} from '../../data/defaultCmsConfig';
import { buildWhatsAppUrl } from '../../data/siteSettings';
import { optimizeUploadedImage } from '../../lib/imageOptimizer';
import {
  loadCmsDraft,
  loadCmsVersions,
  publishCms,
  saveCmsDraft,
  uploadMediaAsset,
} from '../../lib/apiClient';
import type {
  CmsImageEntry,
  CmsPageId,
  CmsSectionConfig,
  CmsSiteConfig,
  CmsVersionRecord,
  ImageAlignToken,
  ImageFitToken,
  LetterSpacingToken,
  LineHeightToken,
  MediaFileItem,
  SectionBgToken,
  SectionSpacingToken,
  SiteSettings,
  TextAlignToken,
  TextFontSizeToken,
  TextFontWeightToken,
} from '../../types';

const EDITOR_PAGES: Array<{ id: CmsPageId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'models', label: 'Models' },
  { id: 'services', label: 'Services' },
  { id: 'portfolio', label: 'Portfolio' },
  { id: 'casting', label: 'Casting & Auditions' },
  { id: 'contact', label: 'Contact Us' },
];

const SAFE_PALETTE = [
  { label: 'Default', value: '' },
  { label: 'Black', value: '#080808' },
  { label: 'Charcoal', value: '#202020' },
  { label: 'Grey', value: '#777777' },
  { label: 'Off-White', value: '#E5E4DF' },
  { label: 'White', value: '#FFFFFF' },
  { label: 'Editorial Gold', value: '#C9A227' },
];

interface WebsiteEditorModuleProps {
  publishedCms: CmsSiteConfig;
  settings: SiteSettings;
  adminEmail: string;
  mediaItems: MediaFileItem[];
  onRefreshAll: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export function WebsiteEditorModule({
  publishedCms,
  settings,
  adminEmail,
  mediaItems,
  onRefreshAll,
  onNotify,
  onError,
}: WebsiteEditorModuleProps) {
  const [activePage, setActivePage] = useState<CmsPageId>('home');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [previewOnly, setPreviewOnly] = useState(false);

  const [draft, setDraft] = useState<CmsSiteConfig>(() => cloneCmsConfig(publishedCms));
  const [undoStack, setUndoStack] = useState<CmsSiteConfig[]>([]);
  const [redoStack, setRedoStack] = useState<CmsSiteConfig[]>([]);
  const [dirty, setDirty] = useState(false);

  const [selectedTarget, setSelectedTarget] = useState<SelectedCmsTarget>(null);
  const [loadingDraft, setLoadingDraft] = useState(true);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [mediaPickerOpen, setMediaPickerOpen] = useState(false);

  // Drag & Drop section state
  const [draggedSectionId, setDraggedSectionId] = useState<string | null>(null);

  // Version History & Confirmations
  const [versionsOpen, setVersionsOpen] = useState(false);
  const [versions, setVersions] = useState<CmsVersionRecord[]>([]);
  const [confirmAction, setConfirmAction] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoadingDraft(true);
    void loadCmsDraft()
      .then((loaded) => {
        if (mounted) {
          setDraft(loaded);
          setUndoStack([]);
          setRedoStack([]);
          setDirty(false);
        }
      })
      .finally(() => {
        if (mounted) setLoadingDraft(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const commitDraftChange = (updater: (prev: CmsSiteConfig) => CmsSiteConfig) => {
    setDraft((prev) => {
      const next = updater(cloneCmsConfig(prev));
      setUndoStack((stack) => [...stack.slice(-24), cloneCmsConfig(prev)]);
      setRedoStack([]);
      setDirty(true);
      return next;
    });
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, cloneCmsConfig(draft)]);
    setUndoStack((u) => u.slice(0, -1));
    setDraft(previous);
    setDirty(true);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, cloneCmsConfig(draft)]);
    setRedoStack((r) => r.slice(0, -1));
    setDraft(next);
    setDirty(true);
  };

  const pageSections = useMemo(
    () =>
      draft.sections
        .filter((s) => s.pageId === activePage)
        .sort((a, b) => a.order - b.order),
    [draft.sections, activePage]
  );

  const reorderSections = (sourceId: string, targetId: string) => {
    if (sourceId === targetId) return;
    commitDraftChange((next) => {
      const ordered = next.sections
        .filter((s) => s.pageId === activePage)
        .sort((a, b) => a.order - b.order);
      const fromIdx = ordered.findIndex((s) => s.id === sourceId);
      const toIdx = ordered.findIndex((s) => s.id === targetId);
      if (fromIdx === -1 || toIdx === -1) return next;
      const [moved] = ordered.splice(fromIdx, 1);
      ordered.splice(toIdx, 0, moved);
      const orderMap = new Map(ordered.map((s, i) => [s.id, i + 1]));
      next.sections = next.sections.map((s) =>
        orderMap.has(s.id) ? { ...s, order: orderMap.get(s.id)! } : s
      );
      return next;
    });
  };

  const moveSectionByOffset = (sectionId: string, delta: -1 | 1) => {
    const idx = pageSections.findIndex((s) => s.id === sectionId);
    const targetIdx = idx + delta;
    if (idx === -1 || targetIdx < 0 || targetIdx >= pageSections.length) return;
    reorderSections(sectionId, pageSections[targetIdx].id);
  };

  const updateSection = (sectionId: string, patch: Partial<CmsSectionConfig>) => {
    commitDraftChange((next) => {
      next.sections = next.sections.map((s) => (s.id === sectionId ? { ...s, ...patch } : s));
      return next;
    });
  };

  const restoreSectionTemplate = (sectionId: string) => {
    const defSec = DEFAULT_CMS_CONFIG.sections.find((s) => s.id === sectionId);
    if (!defSec) return;
    commitDraftChange((next) => {
      next.sections = next.sections.map((s) => (s.id === sectionId ? { ...defSec } : s));
      // Also restore text and image keys prefixed by this section's page/key if matched
      const keyPrefix = sectionId.replace('-', '.') + '.';
      Object.entries(DEFAULT_CMS_CONFIG.texts).forEach(([k, v]) => {
        if (k.startsWith(keyPrefix)) next.texts[k] = { ...v };
      });
      Object.entries(DEFAULT_CMS_CONFIG.images).forEach(([k, v]) => {
        if (k.startsWith(keyPrefix)) next.images[k] = { ...v };
      });
      return next;
    });
    onNotify(`Restored "${defSec.label}" to original template.`);
  };

  const handleSaveDraft = async () => {
    setSaving(true);
    try {
      await saveCmsDraft(
        draft,
        adminEmail,
        `Draft (${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })})`
      );
      setDirty(false);
      onNotify('Draft saved. Public website remains unchanged until you Publish.');
    } catch {
      onError('Could not save draft changes.');
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    try {
      await publishCms(draft, adminEmail);
      setDirty(false);
      await onRefreshAll();
      onNotify('Website changes published live!');
    } catch {
      onError('Failed to publish website changes.');
    } finally {
      setPublishing(false);
    }
  };

  const handleOpenVersions = async () => {
    setVersionsOpen(true);
    try {
      const list = await loadCmsVersions();
      setVersions(list);
    } catch {
      setVersions([]);
    }
  };

  const handleUploadImageForTarget = async (file: File, imageKey: string) => {
    setUploadingImg(true);
    try {
      const opt = await optimizeUploadedImage(file);
      const uploaded = await uploadMediaAsset({
        name: opt.cleanName,
        category: 'Hero Images',
        dataUrl: opt.dataUrl,
        blob: opt.blob,
        mimeType: opt.mimeType,
        sizeBytes: opt.sizeBytes,
        width: opt.width,
        height: opt.height,
        alt: draft.images[imageKey]?.alt || opt.cleanName,
      });
      commitDraftChange((next) => {
        const cur = next.images[imageKey] || DEFAULT_CMS_CONFIG.images[imageKey];
        next.images[imageKey] = {
          ...(cur || {
            url: uploaded.url,
            alt: uploaded.alt,
            focalX: 50,
            focalY: 50,
            opacity: 100,
            objectFit: 'cover',
            alignment: 'center',
          }),
          url: uploaded.url,
          removed: false,
        };
        return next;
      });
      await onRefreshAll();
      onNotify('Image uploaded, optimized, and applied in preview.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Image upload failed.');
    } finally {
      setUploadingImg(false);
    }
  };

  const renderActivePage = () => {
    switch (activePage) {
      case 'about':
        return <AboutPage />;
      case 'models':
        return <ModelsPage />;
      case 'services':
        return <ServicesPage />;
      case 'portfolio':
        return <PortfolioPage />;
      case 'casting':
        return <CastingPage />;
      case 'contact':
        return <ContactPage />;
      default:
        return <HomePage />;
    }
  };

  const previewWidthStyle: React.CSSProperties =
    viewport === 'mobile'
      ? { width: '390px', maxWidth: '100%' }
      : viewport === 'tablet'
        ? { width: '768px', maxWidth: '100%' }
        : { width: '100%' };

  const selectedSection =
    selectedTarget?.type === 'section'
      ? draft.sections.find((s) => s.id === selectedTarget.id) ?? null
      : null;

  const selectedTextEntry =
    selectedTarget?.type === 'text'
      ? draft.texts[selectedTarget.id] ?? { value: '' }
      : null;

  const selectedImageEntry: CmsImageEntry | null =
    selectedTarget?.type === 'image'
      ? draft.images[selectedTarget.id] ??
        DEFAULT_CMS_CONFIG.images[selectedTarget.id] ?? {
          url: '',
          alt: '',
          focalX: 50,
          focalY: 50,
          opacity: 100,
          objectFit: 'cover',
          alignment: 'center',
        }
      : null;

  const fieldCls =
    'w-full min-h-[38px] px-2.5 py-1.5 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]';

  return (
    <div className="border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col min-h-[78vh]">
      {/* TOP TOOLBAR */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {[
              { id: 'desktop', icon: Monitor, label: 'Desktop' },
              { id: 'tablet', icon: Tablet, label: 'Tablet' },
              { id: 'mobile', icon: Smartphone, label: 'Mobile' },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewport(v.id as 'desktop' | 'tablet' | 'mobile')}
                  title={`${v.label} Preview`}
                  className={`px-3 py-2 text-xs inline-flex items-center gap-1.5 ${
                    viewport === v.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] font-semibold'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">{v.label}</span>
                </button>
              );
            })}
          </div>

          <div className="inline-flex border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              title="Undo"
              className="px-2.5 py-2 text-xs disabled:opacity-40 hover:bg-[var(--bg-surface-soft)]"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              title="Redo"
              className="px-2.5 py-2 text-xs disabled:opacity-40 hover:bg-[var(--bg-surface-soft)] border-l border-[var(--border-subtle)]"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setPreviewOnly((p) => !p)}
            className={`px-3 py-2 border text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 ${
              previewOnly
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] text-[var(--text-primary)]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{previewOnly ? 'Editing Off (Preview)' : 'Preview'}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleOpenVersions()}
            className="px-3 py-2 border border-[var(--border-subtle)] text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 hover:border-[var(--border-strong)]"
          >
            <History className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Versions</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {dirty && (
            <button
              type="button"
              onClick={() =>
                setConfirmAction({
                  title: 'Discard Unpublished Changes?',
                  message:
                    'This will revert your visual editor workspace back to the currently published live website version.',
                  confirmLabel: 'Discard Draft',
                  onConfirm: () => {
                    setDraft(cloneCmsConfig(publishedCms));
                    setDirty(false);
                    setUndoStack([]);
                    setRedoStack([]);
                    setConfirmAction(null);
                    onNotify('Reverted to last published version.');
                  },
                })
              }
              className="px-3 py-2 border border-[var(--border-subtle)] text-xs uppercase tracking-[0.14em] hover:border-[var(--border-strong)]"
            >
              Discard
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleSaveDraft()}
            disabled={saving}
            className="px-3.5 py-2 border border-[var(--border-strong)] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-1.5 hover:bg-[var(--bg-surface-soft)] disabled:opacity-50"
          >
            {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>Save Draft</span>
          </button>

          <button
            type="button"
            onClick={() => void handlePublish()}
            disabled={publishing}
            className="px-4 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-bold uppercase tracking-[0.16em] inline-flex items-center gap-1.5 hover:bg-[var(--accent-hover)] disabled:opacity-50"
          >
            {publishing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Globe className="w-3.5 h-3.5" />}
            <span>Publish Live</span>
          </button>
        </div>
      </div>

      {/* 3-PANE BUILDER WORKSPACE */}
      <div className="grid grid-cols-1 xl:grid-cols-12 flex-1 min-h-[640px]">
        {/* LEFT SIDEBAR: Pages & Draggable Sections */}
        <div className="xl:col-span-3 border-b xl:border-b-0 xl:border-r border-[var(--border-subtle)] p-4 space-y-5 overflow-y-auto max-h-[78vh]">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-kicker)] mb-2">
              Pages
            </p>
            <div className="grid grid-cols-2 xl:grid-cols-1 gap-1">
              {EDITOR_PAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setActivePage(p.id);
                    setSelectedTarget(null);
                  }}
                  className={`px-3 py-2 text-left text-xs uppercase tracking-[0.12em] transition-colors ${
                    activePage === p.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] font-bold'
                      : 'hover:bg-[var(--bg-surface-soft)] text-[var(--text-secondary)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4">
            <div className="flex items-center justify-between mb-2">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-kicker)]">
                Sections (Drag to Reorder)
              </p>
            </div>
            <div className="space-y-1.5">
              {pageSections.map((sec, idx) => {
                const isSel = selectedTarget?.type === 'section' && selectedTarget.id === sec.id;
                return (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDraggedSectionId(sec.id)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (draggedSectionId) reorderSections(draggedSectionId, sec.id);
                      setDraggedSectionId(null);
                    }}
                    className={`border p-2 flex items-center justify-between gap-2 text-xs transition-colors cursor-grab ${
                      isSel
                        ? 'border-blue-500 bg-blue-500/5'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface-soft)]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedTarget({ type: 'section', id: sec.id })}
                      className="flex items-center gap-2 min-w-0 flex-1 text-left"
                    >
                      <GripVertical className="w-3.5 h-3.5 text-[var(--text-muted)] shrink-0" />
                      <span className={`truncate ${!sec.visible ? 'line-through opacity-50' : ''}`}>
                        {sec.label}
                      </span>
                    </button>

                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => moveSectionByOffset(sec.id, -1)}
                        disabled={idx === 0}
                        aria-label="Move section up"
                        className="p-1 disabled:opacity-30"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveSectionByOffset(sec.id, 1)}
                        disabled={idx === pageSections.length - 1}
                        aria-label="Move section down"
                        className="p-1 disabled:opacity-30"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => updateSection(sec.id, { visible: !sec.visible })}
                        title={sec.visible ? 'Hide section' : 'Show section'}
                        className="p-1"
                      >
                        {sec.visible ? (
                          <Eye className="w-3.5 h-3.5" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5 text-amber-500" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="border-t border-[var(--border-subtle)] pt-4 space-y-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--accent-kicker)]">
              Page &amp; Global Controls
            </p>
            <button
              type="button"
              onClick={() => setSelectedTarget({ type: 'seo', pageId: activePage })}
              className="w-full px-3 py-2 border border-[var(--border-subtle)] text-left text-xs hover:border-[var(--border-strong)]"
            >
              Edit SEO Title &amp; Meta Description
            </button>
            <button
              type="button"
              onClick={() =>
                setSelectedTarget({ type: 'text', id: 'global.announcement', label: 'Announcement Bar' })
              }
              className="w-full px-3 py-2 border border-[var(--border-subtle)] text-left text-xs hover:border-[var(--border-strong)]"
            >
              Edit Announcement Bar
            </button>
            <button
              type="button"
              onClick={() => setSelectedTarget({ type: 'nav', id: 'home', label: 'Navigation Labels' })}
              className="w-full px-3 py-2 border border-[var(--border-subtle)] text-left text-xs hover:border-[var(--border-strong)]"
            >
              Edit Navigation Menu Labels
            </button>
          </div>
        </div>

        {/* CENTER LIVE WEBSITE PREVIEW (Uses Actual Public Website Components) */}
        <div className="xl:col-span-6 bg-[#141414]/10 p-3 sm:p-4 overflow-auto max-h-[78vh] flex flex-col items-center">
          {loadingDraft ? (
            <div className="py-24 flex items-center gap-2 text-xs text-[var(--text-muted)]">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Loading Visual Website Preview...</span>
            </div>
          ) : (
            <div
              style={previewWidthStyle}
              className="border border-[var(--border-strong)] shadow-lg bg-[var(--bg-canvas)] overflow-x-hidden transition-all"
            >
              <CmsEditorProvider
                cms={draft}
                isEditor={!previewOnly}
                selectedTarget={selectedTarget}
                onSelectTarget={setSelectedTarget}
              >
                <Layout embeddedPreview>{renderActivePage()}</Layout>
              </CmsEditorProvider>
            </div>
          )}
        </div>

        {/* RIGHT INSPECTOR SIDEBAR */}
        <div className="xl:col-span-3 border-t xl:border-t-0 xl:border-l border-[var(--border-subtle)] p-4 overflow-y-auto max-h-[78vh] space-y-4">
          {!selectedTarget && (
            <div className="py-10 text-center space-y-3">
              <Layers className="w-6 h-6 mx-auto text-[var(--text-muted)]" />
              <p className="font-editorial text-xs font-bold uppercase tracking-[0.14em]">
                Click Any Element to Edit
              </p>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                Hover and click any headline, paragraph, image, button, or section inside the live
                website preview to open its visual controls here.
              </p>
            </div>
          )}

          {/* TEXT INSPECTOR */}
          {selectedTarget?.type === 'text' && selectedTextEntry && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <span className="inline-flex items-center gap-1.5 font-editorial text-xs font-bold uppercase tracking-[0.12em]">
                  <Type className="w-3.5 h-3.5" />
                  <span>Text Inspector</span>
                </span>
                <button type="button" onClick={() => setSelectedTarget(null)} className="p-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <p className="text-[11px] text-[var(--text-muted)]">{selectedTarget.label || selectedTarget.id}</p>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Text Content
                </label>
                <textarea
                  rows={4}
                  value={selectedTextEntry.value}
                  onChange={(e) => {
                    const val = e.target.value;
                    commitDraftChange((next) => {
                      next.texts[selectedTarget.id] = {
                        ...next.texts[selectedTarget.id],
                        value: val,
                      };
                      return next;
                    });
                  }}
                  className={fieldCls}
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Font Size
                  </label>
                  <select
                    value={selectedTextEntry.style?.fontSize || ''}
                    onChange={(e) => {
                      const val = (e.target.value || undefined) as TextFontSizeToken | undefined;
                      commitDraftChange((next) => {
                        const cur = next.texts[selectedTarget.id] || { value: '' };
                        next.texts[selectedTarget.id] = {
                          ...cur,
                          style: { ...cur.style, fontSize: val },
                        };
                        return next;
                      });
                    }}
                    className={fieldCls}
                  >
                    <option value="">Template Default</option>
                    <option value="xs">XS</option>
                    <option value="sm">Small</option>
                    <option value="base">Body</option>
                    <option value="lg">Large</option>
                    <option value="xl">Subheading</option>
                    <option value="2xl">Heading</option>
                    <option value="3xl">Editorial XL</option>
                    <option value="display">Display</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Font Weight
                  </label>
                  <select
                    value={selectedTextEntry.style?.fontWeight || ''}
                    onChange={(e) => {
                      const val = (e.target.value || undefined) as TextFontWeightToken | undefined;
                      commitDraftChange((next) => {
                        const cur = next.texts[selectedTarget.id] || { value: '' };
                        next.texts[selectedTarget.id] = {
                          ...cur,
                          style: { ...cur.style, fontWeight: val },
                        };
                        return next;
                      });
                    }}
                    className={fieldCls}
                  >
                    <option value="">Default</option>
                    <option value="normal">Regular</option>
                    <option value="medium">Medium</option>
                    <option value="semibold">Semibold</option>
                    <option value="bold">Bold</option>
                    <option value="black">Black</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Alignment
                  </label>
                  <select
                    value={selectedTextEntry.style?.textAlign || ''}
                    onChange={(e) => {
                      const val = (e.target.value || undefined) as TextAlignToken | undefined;
                      commitDraftChange((next) => {
                        const cur = next.texts[selectedTarget.id] || { value: '' };
                        next.texts[selectedTarget.id] = {
                          ...cur,
                          style: { ...cur.style, textAlign: val },
                        };
                        return next;
                      });
                    }}
                    className={fieldCls}
                  >
                    <option value="">Default</option>
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Letter Spacing
                  </label>
                  <select
                    value={selectedTextEntry.style?.letterSpacing || ''}
                    onChange={(e) => {
                      const val = (e.target.value || undefined) as LetterSpacingToken | undefined;
                      commitDraftChange((next) => {
                        const cur = next.texts[selectedTarget.id] || { value: '' };
                        next.texts[selectedTarget.id] = {
                          ...cur,
                          style: { ...cur.style, letterSpacing: val },
                        };
                        return next;
                      });
                    }}
                    className={fieldCls}
                  >
                    <option value="">Default</option>
                    <option value="tight">Tight</option>
                    <option value="normal">Normal</option>
                    <option value="wide">Wide</option>
                    <option value="editorial">Editorial</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Line Height
                </label>
                <select
                  value={selectedTextEntry.style?.lineHeight || ''}
                  onChange={(e) => {
                    const val = (e.target.value || undefined) as LineHeightToken | undefined;
                    commitDraftChange((next) => {
                      const cur = next.texts[selectedTarget.id] || { value: '' };
                      next.texts[selectedTarget.id] = {
                        ...cur,
                        style: { ...cur.style, lineHeight: val },
                      };
                      return next;
                    });
                  }}
                  className={fieldCls}
                >
                  <option value="">Default</option>
                  <option value="tight">Tight (0.94)</option>
                  <option value="snug">Snug (1.18)</option>
                  <option value="normal">Normal (1.5)</option>
                  <option value="relaxed">Relaxed (1.72)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1.5">
                  Text Color (Brand Safe Palette)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {SAFE_PALETTE.map((swatch) => (
                    <button
                      key={swatch.label}
                      type="button"
                      onClick={() => {
                        commitDraftChange((next) => {
                          const cur = next.texts[selectedTarget.id] || { value: '' };
                          next.texts[selectedTarget.id] = {
                            ...cur,
                            style: { ...cur.style, color: swatch.value || undefined },
                          };
                          return next;
                        });
                      }}
                      title={swatch.label}
                      className={`px-2 py-1 border text-[10px] ${
                        (selectedTextEntry.style?.color || '') === swatch.value
                          ? 'border-blue-500 font-bold'
                          : 'border-[var(--border-subtle)]'
                      }`}
                    >
                      {swatch.value && (
                        <span
                          className="inline-block w-2.5 h-2.5 mr-1 border border-black/20 align-middle"
                          style={{ backgroundColor: swatch.value }}
                        />
                      )}
                      {swatch.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* IMAGE INSPECTOR */}
          {selectedTarget?.type === 'image' && selectedImageEntry && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <span className="inline-flex items-center gap-1.5 font-editorial text-xs font-bold uppercase tracking-[0.12em]">
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Image Inspector</span>
                </span>
                <button type="button" onClick={() => setSelectedTarget(null)} className="p-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="aspect-[16/10] bg-[var(--bg-surface-alt)] border border-[var(--border-subtle)] overflow-hidden">
                {selectedImageEntry.url && !selectedImageEntry.removed ? (
                  <img
                    src={selectedImageEntry.url}
                    alt={selectedImageEntry.alt}
                    className="w-full h-full object-cover"
                    style={{
                      objectPosition: `${selectedImageEntry.focalX}% ${selectedImageEntry.focalY}%`,
                      opacity: selectedImageEntry.opacity / 100,
                    }}
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-[var(--text-muted)]">
                    No image active
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="cursor-pointer min-h-[38px] px-3 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5">
                  {uploadingImg ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>Upload</span>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) void handleUploadImageForTarget(f, selectedTarget.id);
                      e.target.value = '';
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => setMediaPickerOpen(true)}
                  className="min-h-[38px] px-3 py-2 border border-[var(--border-strong)] text-[11px] font-semibold uppercase tracking-[0.12em]"
                >
                  Media Library
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Alt Text (Accessibility &amp; SEO)
                </label>
                <input
                  type="text"
                  value={selectedImageEntry.alt}
                  onChange={(e) => {
                    const alt = e.target.value;
                    commitDraftChange((next) => {
                      next.images[selectedTarget.id] = { ...selectedImageEntry, alt };
                      return next;
                    });
                  }}
                  className={fieldCls}
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Focal Point X ({selectedImageEntry.focalX}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={selectedImageEntry.focalX}
                  onChange={(e) => {
                    const focalX = Number(e.target.value);
                    commitDraftChange((next) => {
                      next.images[selectedTarget.id] = { ...selectedImageEntry, focalX };
                      return next;
                    });
                  }}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Focal Point Y ({selectedImageEntry.focalY}%)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={selectedImageEntry.focalY}
                  onChange={(e) => {
                    const focalY = Number(e.target.value);
                    commitDraftChange((next) => {
                      next.images[selectedTarget.id] = { ...selectedImageEntry, focalY };
                      return next;
                    });
                  }}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Opacity ({selectedImageEntry.opacity}%)
                </label>
                <input
                  type="range"
                  min={20}
                  max={100}
                  value={selectedImageEntry.opacity}
                  onChange={(e) => {
                    const opacity = Number(e.target.value);
                    commitDraftChange((next) => {
                      next.images[selectedTarget.id] = { ...selectedImageEntry, opacity };
                      return next;
                    });
                  }}
                  className="w-full"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Image Fit
                  </label>
                  <select
                    value={selectedImageEntry.objectFit}
                    onChange={(e) => {
                      const objectFit = e.target.value as ImageFitToken;
                      commitDraftChange((next) => {
                        next.images[selectedTarget.id] = { ...selectedImageEntry, objectFit };
                        return next;
                      });
                    }}
                    className={fieldCls}
                  >
                    <option value="cover">Cover (Crop)</option>
                    <option value="contain">Contain</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    Alignment
                  </label>
                  <select
                    value={selectedImageEntry.alignment}
                    onChange={(e) => {
                      const alignment = e.target.value as ImageAlignToken;
                      commitDraftChange((next) => {
                        next.images[selectedTarget.id] = { ...selectedImageEntry, alignment };
                        return next;
                      });
                    }}
                    className={fieldCls}
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>

              {selectedImageEntry.optional && (
                <button
                  type="button"
                  onClick={() => {
                    commitDraftChange((next) => {
                      next.images[selectedTarget.id] = {
                        ...selectedImageEntry,
                        removed: !selectedImageEntry.removed,
                      };
                      return next;
                    });
                  }}
                  className="w-full py-2 border border-[var(--border-subtle)] text-xs inline-flex items-center justify-center gap-1.5 hover:border-[var(--border-strong)]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>
                    {selectedImageEntry.removed ? 'Restore Optional Image' : 'Remove Optional Image'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* SECTION INSPECTOR */}
          {selectedTarget?.type === 'section' && selectedSection && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <span className="font-editorial text-xs font-bold uppercase tracking-[0.12em]">
                  Section: {selectedSection.label}
                </span>
                <button type="button" onClick={() => setSelectedTarget(null)} className="p-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <label className="flex items-center justify-between border border-[var(--border-subtle)] p-3 text-xs cursor-pointer">
                <span>Show Section on Website</span>
                <input
                  type="checkbox"
                  checked={selectedSection.visible}
                  onChange={(e) => updateSection(selectedSection.id, { visible: e.target.checked })}
                  className="w-4 h-4 accent-[var(--accent-primary)]"
                />
              </label>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Section Background
                </label>
                <select
                  value={selectedSection.background}
                  onChange={(e) =>
                    updateSection(selectedSection.id, {
                      background: e.target.value as SectionBgToken,
                    })
                  }
                  className={fieldCls}
                >
                  <option value="default">Template Default</option>
                  <option value="canvas">Warm Editorial Canvas</option>
                  <option value="surface">Pure Surface</option>
                  <option value="banner">Editorial Banner Grey</option>
                  <option value="dark">Luxury Black Band</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Section Spacing
                </label>
                <select
                  value={selectedSection.spacing}
                  onChange={(e) =>
                    updateSection(selectedSection.id, {
                      spacing: e.target.value as SectionSpacingToken,
                    })
                  }
                  className={fieldCls}
                >
                  <option value="compact">Compact</option>
                  <option value="normal">Standard Editorial</option>
                  <option value="spacious">Spacious Luxury</option>
                </select>
              </div>

              {selectedSection.primaryCtaLabel !== undefined && (
                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-kicker)]">
                    Primary Button
                  </p>
                  <input
                    type="text"
                    value={selectedSection.primaryCtaLabel}
                    onChange={(e) =>
                      updateSection(selectedSection.id, { primaryCtaLabel: e.target.value })
                    }
                    placeholder="Button label"
                    className={fieldCls}
                  />
                  <input
                    type="text"
                    value={selectedSection.primaryCtaLink || ''}
                    onChange={(e) =>
                      updateSection(selectedSection.id, { primaryCtaLink: e.target.value })
                    }
                    placeholder="/portfolio or https://..."
                    className={fieldCls}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateSection(selectedSection.id, {
                        primaryCtaLink: buildWhatsAppUrl(
                          settings.whatsappNumber,
                          settings.whatsappMessage
                        ),
                      })
                    }
                    className="text-[11px] underline text-[var(--accent-kicker)]"
                  >
                    Use Official WhatsApp Link
                  </button>
                </div>
              )}

              {selectedSection.secondaryCtaLabel !== undefined && (
                <div className="border-t border-[var(--border-subtle)] pt-3 space-y-2.5">
                  <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--accent-kicker)]">
                    Secondary Button
                  </p>
                  <input
                    type="text"
                    value={selectedSection.secondaryCtaLabel}
                    onChange={(e) =>
                      updateSection(selectedSection.id, { secondaryCtaLabel: e.target.value })
                    }
                    placeholder="Button label"
                    className={fieldCls}
                  />
                  <input
                    type="text"
                    value={selectedSection.secondaryCtaLink || ''}
                    onChange={(e) =>
                      updateSection(selectedSection.id, { secondaryCtaLink: e.target.value })
                    }
                    placeholder="/apply or https://..."
                    className={fieldCls}
                  />
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  setConfirmAction({
                    title: `Restore "${selectedSection.label}"?`,
                    message:
                      'This will reset this section’s layout, spacing, buttons, and copy back to the original studio template.',
                    confirmLabel: 'Restore Template',
                    onConfirm: () => {
                      restoreSectionTemplate(selectedSection.id);
                      setConfirmAction(null);
                    },
                  })
                }
                className="w-full py-2.5 border border-[var(--border-subtle)] text-xs inline-flex items-center justify-center gap-1.5 hover:border-[var(--border-strong)]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Restore Section Template</span>
              </button>
            </div>
          )}

          {/* NAV LABELS INSPECTOR */}
          {selectedTarget?.type === 'nav' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <span className="font-editorial text-xs font-bold uppercase tracking-[0.12em]">
                  Navigation Menu Labels
                </span>
                <button type="button" onClick={() => setSelectedTarget(null)} className="p-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              {Object.entries(draft.navLabels).map(([key, val]) => (
                <div key={key}>
                  <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                    {key}
                  </label>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => {
                      const v = e.target.value;
                      commitDraftChange((next) => {
                        next.navLabels[key] = v;
                        return next;
                      });
                    }}
                    className={fieldCls}
                  />
                </div>
              ))}
            </div>
          )}

          {/* SEO INSPECTOR */}
          {selectedTarget?.type === 'seo' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                <span className="font-editorial text-xs font-bold uppercase tracking-[0.12em]">
                  SEO: {activePage.toUpperCase()}
                </span>
                <button type="button" onClick={() => setSelectedTarget(null)} className="p-1">
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  SEO Page Title
                </label>
                <input
                  type="text"
                  value={draft.seo[activePage]?.title || ''}
                  onChange={(e) => {
                    const title = e.target.value;
                    commitDraftChange((next) => {
                      next.seo[activePage] = { ...next.seo[activePage], title };
                      return next;
                    });
                  }}
                  className={fieldCls}
                />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1">
                  Meta Description
                </label>
                <textarea
                  rows={4}
                  value={draft.seo[activePage]?.description || ''}
                  onChange={(e) => {
                    const description = e.target.value;
                    commitDraftChange((next) => {
                      next.seo[activePage] = { ...next.seo[activePage], description };
                      return next;
                    });
                  }}
                  className={fieldCls}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Media Library Picker for Selected Image */}
      <MediaPickerModal
        open={mediaPickerOpen}
        mediaItems={mediaItems}
        onClose={() => setMediaPickerOpen(false)}
        onSelect={(item) => {
          if (selectedTarget?.type !== 'image') return;
          commitDraftChange((next) => {
            const cur = next.images[selectedTarget.id] || DEFAULT_CMS_CONFIG.images[selectedTarget.id];
            next.images[selectedTarget.id] = {
              ...(cur || {
                url: item.url,
                alt: item.alt,
                focalX: 50,
                focalY: 50,
                opacity: 100,
                objectFit: 'cover',
                alignment: 'center',
              }),
              url: item.url,
              alt: cur?.alt || item.alt,
              removed: false,
            };
            return next;
          });
        }}
      />

      {/* Version History Modal */}
      {versionsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setVersionsOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-4 max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.12em]">
                CMS Version History
              </h3>
              <button type="button" onClick={() => setVersionsOpen(false)} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            {versions.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">
                No saved versions yet. Save a draft or publish changes to create restore points.
              </p>
            ) : (
              <div className="divide-y divide-[var(--border-subtle)]">
                {versions.map((ver) => (
                  <div key={ver.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold truncate">{ver.label}</p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {ver.status.toUpperCase()} · {ver.createdBy}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setDraft(cloneCmsConfig(ver.config));
                        setDirty(true);
                        setVersionsOpen(false);
                        onNotify(`Loaded version "${ver.label}" into editor draft.`);
                      }}
                      className="px-3 py-1.5 border border-[var(--border-strong)] text-[11px] uppercase tracking-[0.14em]"
                    >
                      Restore
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      {confirmAction && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setConfirmAction(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-4"
          >
            <h3 className="font-editorial text-base font-bold uppercase">{confirmAction.title}</h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              {confirmAction.message}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 border border-[var(--border-subtle)] text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmAction.onConfirm}
                className="px-5 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
