import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  Grid,
  Image as ImageIcon,
  List,
  Loader2,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { formatBytes, optimizeUploadedImage } from '../../lib/imageOptimizer';
import {
  deleteMediaAsset,
  updateMediaAsset,
  uploadMediaAsset,
} from '../../lib/apiClient';
import { BUNDLED_MEDIA_ITEMS } from '../../data/defaultCmsConfig';
import type {
  CmsSiteConfig,
  MediaCategory,
  MediaFileItem,
  ModelProfile,
  PortfolioItem,
  PromotionalPopup,
  ServiceItem,
} from '../../types';

export const MEDIA_CATEGORIES: MediaCategory[] = [
  'Hero Images',
  'Models',
  'Portfolio',
  'Services',
  'Banners',
  'Offers',
  'Behind the Scenes',
  'Logos',
  'Other',
];

interface MediaLibraryModuleProps {
  mediaItems: MediaFileItem[];
  cmsConfig: CmsSiteConfig;
  models: ModelProfile[];
  portfolio: PortfolioItem[];
  services: ServiceItem[];
  popups: PromotionalPopup[];
  onRefresh: () => Promise<void>;
  onNotify: (msg: string) => void;
  onError: (msg: string) => void;
}

export function computeMediaUsage(
  url: string,
  cmsConfig: CmsSiteConfig,
  models: ModelProfile[],
  portfolio: PortfolioItem[],
  services: ServiceItem[],
  popups: PromotionalPopup[]
): string[] {
  if (!url) return [];
  const refs: string[] = [];
  Object.entries(cmsConfig.images || {}).forEach(([k, v]) => {
    if (v?.url === url && !v.removed) refs.push(`CMS: ${k}`);
  });
  models.forEach((m) => {
    if (m.coverImage === url || m.gallery?.includes(url)) refs.push(`Model: ${m.name}`);
  });
  portfolio.forEach((p) => {
    if (p.imageUrl === url) refs.push(`Portfolio: ${p.title}`);
  });
  services.forEach((s) => {
    if (s.imageUrl === url) refs.push(`Service: ${s.title}`);
  });
  popups.forEach((p) => {
    if (p.imageUrl === url || p.mobileImageUrl === url) refs.push(`Popup: ${p.name}`);
  });
  return refs;
}

export function MediaLibraryModule({
  mediaItems,
  cmsConfig,
  models,
  portfolio,
  services,
  popups,
  onRefresh,
  onNotify,
  onError,
}: MediaLibraryModuleProps) {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | MediaCategory>('All');
  const [uploadCategory, setUploadCategory] = useState<MediaCategory>('Portfolio');
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [previewItem, setPreviewItem] = useState<MediaFileItem | null>(null);
  const [editingItem, setEditingItem] = useState<MediaFileItem | null>(null);
  const [editName, setEditName] = useState('');
  const [editAlt, setEditAlt] = useState('');
  const [editCategory, setEditCategory] = useState<MediaCategory>('Other');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<{ item: MediaFileItem; usages: string[] } | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingId, setReplacingId] = useState<string | null>(null);

  const combinedMedia = useMemo(() => {
    const map = new Map<string, MediaFileItem>();
    mediaItems.forEach((item) => map.set(item.id, item));
    BUNDLED_MEDIA_ITEMS.forEach((b) => {
      if (!map.has(b.id)) map.set(b.id, b);
    });
    return Array.from(map.values());
  }, [mediaItems]);

  const filteredMedia = useMemo(() => {
    const q = search.trim().toLowerCase();
    return combinedMedia.filter((item) => {
      const catOk = categoryFilter === 'All' || item.category === categoryFilter;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.alt.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [combinedMedia, search, categoryFilter]);

  const handleFilesUpload = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setUploading(true);
    let uploadedCount = 0;
    try {
      for (const file of Array.from(fileList)) {
        const optimized = await optimizeUploadedImage(file);
        await uploadMediaAsset({
          name: optimized.cleanName,
          category: uploadCategory,
          dataUrl: optimized.dataUrl,
          blob: optimized.blob,
          mimeType: optimized.mimeType,
          sizeBytes: optimized.sizeBytes,
          width: optimized.width,
          height: optimized.height,
          alt: optimized.cleanName.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' '),
        });
        uploadedCount += 1;
      }
      await onRefresh();
      onNotify(`Uploaded and optimized ${uploadedCount} image${uploadedCount === 1 ? '' : 's'}.`);
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to upload image(s).');
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || editingItem.isBundled) return;
    try {
      await updateMediaAsset(editingItem.id, {
        name: editName.trim() || editingItem.name,
        alt: editAlt.trim(),
        category: editCategory,
      });
      setEditingItem(null);
      await onRefresh();
      onNotify('Media details updated.');
    } catch {
      onError('Could not update media details.');
    }
  };

  const handleReplaceFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !replacingId) return;
    setUploading(true);
    try {
      const optimized = await optimizeUploadedImage(file);
      await updateMediaAsset(replacingId, {
        url: optimized.dataUrl,
        mimeType: optimized.mimeType,
        sizeBytes: optimized.sizeBytes,
        width: optimized.width,
        height: optimized.height,
      });
      await onRefresh();
      onNotify('Media file replaced with optimized image.');
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Failed to replace image.');
    } finally {
      setUploading(false);
      setReplacingId(null);
      e.target.value = '';
    }
  };

  const requestDelete = (item: MediaFileItem) => {
    if (item.isBundled) {
      onError('Bundled studio starter assets cannot be deleted.');
      return;
    }
    const usages = computeMediaUsage(item.url, cmsConfig, models, portfolio, services, popups);
    setConfirmDelete({ item, usages });
  };

  const executeDelete = async () => {
    if (!confirmDelete) return;
    try {
      await deleteMediaAsset(confirmDelete.item.id);
      setConfirmDelete(null);
      await onRefresh();
      onNotify('Media image deleted.');
    } catch {
      onError('Failed to delete media image.');
    }
  };

  const copyUrl = (item: MediaFileItem) => {
    void navigator.clipboard?.writeText(item.url).then(() => {
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1600);
    });
  };

  return (
    <div className="space-y-6">
      <input
        ref={replaceInputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        className="sr-only"
        onChange={handleReplaceFile}
      />

      {/* Drag & Drop Multi-Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFilesUpload(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed p-6 sm:p-8 transition-colors bg-[var(--bg-surface)] ${
          dragging ? 'border-[var(--accent-primary)] bg-[var(--bg-surface-soft)]' : 'border-[var(--border-subtle)]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-11 h-11 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] flex items-center justify-center shrink-0">
              {uploading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Upload className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="font-editorial text-sm sm:text-base font-bold uppercase tracking-[0.1em]">
                Upload &amp; Optimize Studio Media
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                Drag and drop multiple JPG, JPEG, PNG, or WebP files here. Images are automatically
                validated, resized, and optimized for fast delivery.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as MediaCategory)}
              aria-label="Upload category"
              className="min-h-[44px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            >
              {MEDIA_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                  {cat}
                </option>
              ))}
            </select>
            <label className="cursor-pointer min-h-[44px] inline-flex items-center gap-2 px-5 py-2.5 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.16em] hover:bg-[var(--accent-hover)] transition-colors">
              <Upload className="w-3.5 h-3.5" />
              <span>{uploading ? 'Optimizing...' : 'Select Images'}</span>
              <input
                type="file"
                multiple
                disabled={uploading}
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(e) => {
                  void handleFilesUpload(e.target.files);
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Filter & View Bar */}
      <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-sm">
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search images by name, alt, or category..."
              className="w-full min-h-[42px] pl-9 pr-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'All' | MediaCategory)}
            className="min-h-[42px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs text-[var(--text-primary)]"
          >
            <option value="All" className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
              All Categories ({combinedMedia.length})
            </option>
            {MEDIA_CATEGORIES.map((cat) => (
              <option key={cat} value={cat} className="bg-[var(--bg-surface)] text-[var(--text-primary)]">
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-muted)] tabular-nums mr-2">
            {filteredMedia.length} assets
          </span>
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            aria-label="Grid view"
            className={`w-10 h-10 inline-flex items-center justify-center border ${
              viewMode === 'grid'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <Grid className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="List view"
            className={`w-10 h-10 inline-flex items-center justify-center border ${
              viewMode === 'list'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] border-[var(--accent-primary)]'
                : 'border-[var(--border-subtle)] text-[var(--text-secondary)]'
            }`}
          >
            <List className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Grid or List Presentation */}
      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredMedia.map((item) => {
            const usages = computeMediaUsage(item.url, cmsConfig, models, portfolio, services, popups);
            return (
              <div
                key={item.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex flex-col justify-between overflow-hidden"
              >
                <div>
                  <div className="relative aspect-[4/3] bg-[var(--bg-surface-alt)] overflow-hidden group">
                    <img
                      src={item.url}
                      alt={item.alt || item.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="w-9 h-9 bg-white text-[#080808] flex items-center justify-center"
                        title="Preview full image"
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => copyUrl(item)}
                        className="w-9 h-9 bg-white text-[#080808] flex items-center justify-center"
                        title="Copy URL"
                      >
                        {copiedId === item.id ? (
                          <Check className="w-4 h-4" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <p className="font-semibold text-xs text-[var(--text-primary)] truncate" title={item.name}>
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {item.category} · {item.width}×{item.height} · {formatBytes(item.sizeBytes)}
                    </p>
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--accent-kicker)]">
                      {usages.length > 0 ? `In use (${usages.length})` : 'Unused'}
                      {item.isBundled ? ' · Bundled' : ''}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    {!item.isBundled && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingItem(item);
                            setEditName(item.name);
                            setEditAlt(item.alt);
                            setEditCategory(item.category);
                          }}
                          className="px-2.5 py-1.5 border border-[var(--border-subtle)] text-[11px] hover:border-[var(--border-strong)] inline-flex items-center gap-1"
                        >
                          <Pencil className="w-3 h-3" />
                          <span>Rename</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplacingId(item.id);
                            replaceInputRef.current?.click();
                          }}
                          className="px-2.5 py-1.5 border border-[var(--border-subtle)] text-[11px] hover:border-[var(--border-strong)] inline-flex items-center gap-1"
                        >
                          <RefreshCw className="w-3 h-3" />
                          <span>Replace</span>
                        </button>
                      </>
                    )}
                    {item.isBundled && (
                      <button
                        type="button"
                        onClick={() => copyUrl(item)}
                        className="px-2.5 py-1.5 border border-[var(--border-subtle)] text-[11px] hover:border-[var(--border-strong)] inline-flex items-center gap-1"
                      >
                        {copiedId === item.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === item.id ? 'Copied' : 'Copy Path'}</span>
                      </button>
                    )}
                  </div>
                  {!item.isBundled && (
                    <button
                      type="button"
                      onClick={() => requestDelete(item)}
                      aria-label={`Delete ${item.name}`}
                      className="p-1.5 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] editorial-scroll-x">
          <table className="w-full min-w-[720px] text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-soft)] text-[10px] uppercase tracking-[0.18em] text-[var(--text-muted)]">
                <th className="p-3.5">Preview &amp; Name</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Dimensions / Size</th>
                <th className="p-3.5">Usage</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredMedia.map((item) => {
                const usages = computeMediaUsage(item.url, cmsConfig, models, portfolio, services, popups);
                return (
                  <tr key={item.id} className="hover:bg-[var(--bg-surface-soft)]">
                    <td className="p-3.5 flex items-center gap-3">
                      <img
                        src={item.url}
                        alt={item.alt || item.name}
                        className="w-12 h-12 object-cover bg-[var(--bg-surface-alt)] shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-semibold truncate max-w-[220px]">{item.name}</p>
                        <p className="text-[11px] text-[var(--text-muted)] truncate max-w-[220px]">
                          {item.alt || 'No alt text'}
                        </p>
                      </div>
                    </td>
                    <td className="p-3.5">{item.category}</td>
                    <td className="p-3.5 tabular-nums">
                      {item.width}×{item.height} · {formatBytes(item.sizeBytes)}
                    </td>
                    <td className="p-3.5">
                      {usages.length > 0 ? (
                        <span className="text-[11px] text-[var(--accent-kicker)]">
                          {usages.slice(0, 2).join(', ')}
                          {usages.length > 2 ? ` +${usages.length - 2}` : ''}
                        </span>
                      ) : (
                        <span className="text-[var(--text-muted)]">Unused</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right space-x-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="px-2.5 py-1.5 border border-[var(--border-subtle)]"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => copyUrl(item)}
                        className="px-2.5 py-1.5 border border-[var(--border-subtle)]"
                      >
                        {copiedId === item.id ? 'Copied' : 'Copy URL'}
                      </button>
                      {!item.isBundled && (
                        <button
                          type="button"
                          onClick={() => requestDelete(item)}
                          className="px-2.5 py-1.5 border border-[var(--border-subtle)] hover:bg-[var(--accent-primary)] hover:text-white"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="max-w-3xl w-full bg-[var(--bg-surface)] border border-[var(--border-strong)] p-5 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <div>
                <p className="font-editorial text-sm font-bold uppercase">{previewItem.name}</p>
                <p className="text-xs text-[var(--text-muted)]">
                  {previewItem.category} · {previewItem.width}×{previewItem.height} ·{' '}
                  {formatBytes(previewItem.sizeBytes)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="w-9 h-9 border border-[var(--border-subtle)] flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="max-h-[65vh] overflow-hidden bg-[var(--bg-surface-alt)] flex items-center justify-center">
              <img
                src={previewItem.url}
                alt={previewItem.alt || previewItem.name}
                className="max-h-[65vh] w-auto object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Rename / Metadata Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setEditingItem(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-4"
          >
            <h3 className="font-editorial text-base font-bold uppercase border-b border-[var(--border-subtle)] pb-3">
              Edit Media Details
            </h3>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                File Name
              </label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs"
              />
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                Category
              </label>
              <select
                value={editCategory}
                onChange={(e) => setEditCategory(e.target.value as MediaCategory)}
                className="w-full min-h-[42px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs"
              >
                {MEDIA_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] mb-1">
                Alt Text
              </label>
              <input
                type="text"
                value={editAlt}
                onChange={(e) => setEditAlt(e.target.value)}
                className="w-full min-h-[42px] px-3 py-2 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 border border-[var(--border-subtle)] text-xs"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[var(--accent-primary)] text-[var(--accent-text-on-primary)] text-xs font-semibold uppercase tracking-[0.16em]"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Safe Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-md w-full bg-[var(--bg-surface)] border border-[var(--border-strong)] p-6 space-y-4"
          >
            <h3 className="font-editorial text-base font-bold uppercase">
              Confirm Media Deletion
            </h3>
            <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
              Are you sure you want to permanently delete <strong>{confirmDelete.item.name}</strong>?
            </p>
            {confirmDelete.usages.length > 0 && (
              <div className="border border-amber-500/60 bg-amber-500/10 p-3 text-xs space-y-1">
                <p className="font-bold uppercase tracking-[0.14em] text-[10px]">
                  Warning: Currently In Use
                </p>
                <p>This image is referenced in: {confirmDelete.usages.join(', ')}.</p>
                <p>Deleting it may break those published frames until replaced.</p>
              </div>
            )}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 border border-[var(--border-subtle)] text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => void executeDelete()}
                className="px-5 py-2 bg-[#080808] text-white text-xs font-semibold uppercase tracking-[0.16em]"
              >
                Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Reusable Media Picker Modal used by Website Editor, Offers & Popups, Models, Portfolio, and Services.
 */
export function MediaPickerModal({
  open,
  mediaItems,
  onSelect,
  onClose,
}: {
  open: boolean;
  mediaItems: MediaFileItem[];
  onSelect: (item: MediaFileItem) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState<'All' | MediaCategory>('All');

  const allItems = useMemo(() => {
    const map = new Map<string, MediaFileItem>();
    mediaItems.forEach((m) => map.set(m.id, m));
    BUNDLED_MEDIA_ITEMS.forEach((b) => {
      if (!map.has(b.id)) map.set(b.id, b);
    });
    return Array.from(map.values());
  }, [mediaItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allItems.filter(
      (i) =>
        (cat === 'All' || i.category === cat) &&
        (!q || i.name.toLowerCase().includes(q) || i.alt.toLowerCase().includes(q))
    );
  }, [allItems, search, cat]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="max-w-4xl w-full max-h-[85vh] bg-[var(--bg-surface)] border border-[var(--border-strong)] flex flex-col overflow-hidden"
      >
        <div className="p-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4" />
            <h3 className="font-editorial text-sm font-bold uppercase tracking-[0.12em]">
              Select From Media Library
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 border border-[var(--border-subtle)] flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 border-b border-[var(--border-subtle)] flex flex-wrap gap-2">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search library..."
            className="flex-1 min-w-[180px] min-h-[38px] px-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs"
          />
          <select
            value={cat}
            onChange={(e) => setCat(e.target.value as 'All' | MediaCategory)}
            className="min-h-[38px] px-3 bg-[var(--bg-input)] border border-[var(--border-subtle)] text-xs"
          >
            <option value="All">All Categories</option>
            {MEDIA_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        <div className="p-4 overflow-y-auto grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {filtered.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item);
                onClose();
              }}
              className="group border border-[var(--border-subtle)] hover:border-[var(--accent-primary)] text-left overflow-hidden bg-[var(--bg-surface-soft)]"
            >
              <div className="aspect-[4/3] bg-[var(--bg-surface-alt)] overflow-hidden">
                <img
                  src={item.url}
                  alt={item.alt || item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <div className="p-2.5">
                <p className="text-[11px] font-semibold truncate">{item.name}</p>
                <p className="text-[10px] text-[var(--text-muted)] truncate">{item.category}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
