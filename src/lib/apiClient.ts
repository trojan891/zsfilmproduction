/**
 * Dual-mode backend adapter for ZSFilm Production.
 * - Default ('firebase'): uses Firebase Firestore + Auth (active in AI Studio live preview).
 * - Production InfinityFree ('php'): enabled via VITE_BACKEND_MODE=php to talk to relative /api/*.php
 *   endpoints backed by MySQL + PHP Sessions + CSRF tokens.
 */

import * as fs from './firestoreService';
import { mergeWithDefaultCms } from '../data/defaultCmsConfig';
import type {
  AdminActivityLog,
  ApplicationStatus,
  CastingCall,
  CmsSiteConfig,
  CmsVersionRecord,
  ContactEnquiry,
  EnquiryStatus,
  MediaCategory,
  MediaFileItem,
  ModelApplication,
  ModelProfile,
  PortfolioItem,
  PromotionalPopup,
  ReviewSummary,
  ServiceItem,
  SiteSettings,
} from '../types';

export const BACKEND_MODE: 'firebase' | 'php' =
  import.meta.env.VITE_BACKEND_MODE === 'php' ? 'php' : 'firebase';

let phpCsrfToken = '';

export function setPhpCsrfToken(token: string) {
  phpCsrfToken = token;
}

async function phpFetch<T>(
  endpoint: string,
  options: { method?: string; body?: unknown; formData?: FormData } = {}
): Promise<T> {
  const headers: Record<string, string> = {};
  if (phpCsrfToken) {
    headers['X-CSRF-Token'] = phpCsrfToken;
  }
  let body: BodyInit | undefined;
  if (options.formData) {
    body = options.formData;
  } else if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
    body = JSON.stringify(options.body);
  }

  const res = await fetch(`./api/${endpoint}`, {
    method: options.method ?? 'GET',
    credentials: 'include',
    headers,
    body,
  });

  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  if (typeof data.csrfToken === 'string') {
    phpCsrfToken = data.csrfToken;
  }
  if (!res.ok) {
    throw new Error(String(data.error || `Request failed (${res.status})`));
  }
  return data as T;
}

export async function phpCheckSession(): Promise<{
  authenticated: boolean;
  email: string | null;
  needsInstall: boolean;
}> {
  const res = await phpFetch<{
    authenticated: boolean;
    admin?: { email: string };
    needsInstall?: boolean;
  }>('auth.php?action=me');
  return {
    authenticated: Boolean(res.authenticated),
    email: res.admin?.email ?? null,
    needsInstall: Boolean(res.needsInstall),
  };
}

export async function phpLogin(email: string, password: string): Promise<{ email: string }> {
  const res = await phpFetch<{ admin: { email: string } }>('auth.php?action=login', {
    method: 'POST',
    body: { email, password },
  });
  return res.admin;
}

export async function phpLogout(): Promise<void> {
  await phpFetch('auth.php?action=logout', { method: 'POST' });
}

export async function phpChangePassword(currentPassword: string, newPassword: string): Promise<void> {
  await phpFetch('auth.php?action=change_password', {
    method: 'POST',
    body: { currentPassword, newPassword },
  });
}

export async function phpInstallFirstAdmin(email: string, password: string): Promise<void> {
  await phpFetch('install.php', {
    method: 'POST',
    body: { email, password },
  });
}

export interface PublicBundle {
  settings: Partial<SiteSettings> | null;
  cms: CmsSiteConfig;
  models: ModelProfile[];
  portfolio: PortfolioItem[];
  castings: CastingCall[];
  services: ServiceItem[];
  reviews: ReviewSummary[];
  popups: PromotionalPopup[];
}

export async function fetchPublicBundle(): Promise<PublicBundle> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{
      settings?: Partial<SiteSettings>;
      cms?: Partial<CmsSiteConfig>;
      models?: ModelProfile[];
      portfolio?: PortfolioItem[];
      castings?: CastingCall[];
      services?: ServiceItem[];
      reviews?: ReviewSummary[];
      popups?: PromotionalPopup[];
    }>('public.php');
    return {
      settings: res.settings ?? null,
      cms: mergeWithDefaultCms(res.cms ?? null),
      models: res.models ?? [],
      portfolio: res.portfolio ?? [],
      castings: res.castings ?? [],
      services: res.services ?? [],
      reviews: res.reviews ?? [],
      popups: res.popups ?? [],
    };
  }

  const [settings, cms, models, portfolio, castings, services, reviews, popups] = await Promise.all([
    fs.fetchSiteSettings().catch(() => null),
    fs.fetchPublishedCmsConfig().catch(() => mergeWithDefaultCms(null)),
    fs.fetchPublishedModels().catch(() => []),
    fs.fetchPublishedPortfolio().catch(() => []),
    fs.fetchOpenCastings().catch(() => []),
    fs.fetchPublishedServices().catch(() => []),
    fs.fetchPublishedReviews().catch(() => []),
    fs.fetchEnabledPopups().catch(() => []),
  ]);

  return { settings, cms, models, portfolio, castings, services, reviews, popups };
}

export async function recordPopupEvent(
  popupId: string,
  eventType: 'impression' | 'click' | 'dismiss'
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch('popups.php?action=track', {
      method: 'POST',
      body: { id: popupId, event: eventType },
    }).catch(() => undefined);
    return;
  }
  await fs.recordPopupAnalyticsEvent(popupId, eventType);
}

export async function submitEnquiry(payload: Parameters<typeof fs.submitContactEnquiry>[0]): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ id: string }>('enquiries.php', { method: 'POST', body: payload });
    return String(res.id);
  }
  return fs.submitContactEnquiry(payload);
}

export async function submitApplication(
  payload: Parameters<typeof fs.submitModelApplication>[0] & {
    headshotFile?: File | null;
    fullLengthFile?: File | null;
    existingPortfolioFile?: File | null;
  }
): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const fd = new FormData();
    fd.append('payload', JSON.stringify(payload));
    if (payload.headshotFile) fd.append('headshot', payload.headshotFile);
    if (payload.fullLengthFile) fd.append('fullLength', payload.fullLengthFile);
    if (payload.existingPortfolioFile) fd.append('existingPortfolio', payload.existingPortfolioFile);
    const res = await phpFetch<{ id: string }>('applications.php', {
      method: 'POST',
      formData: fd,
    });
    return String(res.id);
  }
  return fs.submitModelApplication(payload);
}

// ==========================================
// Admin CMS Operations
// ==========================================

export async function loadCmsDraft(): Promise<CmsSiteConfig> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ draft?: Partial<CmsSiteConfig> }>('cms.php?action=draft');
    return mergeWithDefaultCms(res.draft ?? null);
  }
  return fs.fetchAdminCmsDraft();
}

export async function saveCmsDraft(
  config: CmsSiteConfig,
  actorEmail: string,
  versionLabel?: string
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch('cms.php?action=save_draft', {
      method: 'POST',
      body: { config, label: versionLabel || '' },
    });
    return;
  }
  await fs.saveAdminCmsDraft(config, actorEmail, versionLabel);
}

export async function publishCms(
  config: CmsSiteConfig,
  actorEmail: string,
  versionLabel?: string
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch('cms.php?action=publish', {
      method: 'POST',
      body: { config, label: versionLabel || '' },
    });
    return;
  }
  await fs.publishAdminCmsConfig(config, actorEmail, versionLabel);
}

export async function loadCmsVersions(): Promise<CmsVersionRecord[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ versions: CmsVersionRecord[] }>('cms.php?action=versions');
    return (res.versions ?? []).map((v) => ({
      ...v,
      config: mergeWithDefaultCms(v.config),
    }));
  }
  return fs.fetchAdminCmsVersions();
}

// ==========================================
// Admin Media Library Operations
// ==========================================

export async function loadAdminMedia(): Promise<MediaFileItem[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: MediaFileItem[] }>('media.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminMedia();
}

export async function uploadMediaAsset(params: {
  name: string;
  category: MediaCategory;
  dataUrl: string;
  blob?: Blob;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  alt: string;
}): Promise<MediaFileItem> {
  if (BACKEND_MODE === 'php') {
    const fd = new FormData();
    if (params.blob) {
      fd.append('file', params.blob, params.name);
    }
    fd.append('name', params.name);
    fd.append('category', params.category);
    fd.append('alt', params.alt);
    fd.append('width', String(params.width));
    fd.append('height', String(params.height));
    const res = await phpFetch<{ item: MediaFileItem }>('media.php', {
      method: 'POST',
      formData: fd,
    });
    return res.item;
  }

  const id = await fs.createAdminMediaFile({
    name: params.name,
    category: params.category,
    url: params.dataUrl,
    mimeType: params.mimeType,
    sizeBytes: params.sizeBytes,
    width: params.width,
    height: params.height,
    alt: params.alt,
  });

  return {
    id,
    name: params.name,
    category: params.category,
    url: params.dataUrl,
    mimeType: params.mimeType,
    sizeBytes: params.sizeBytes,
    width: params.width,
    height: params.height,
    alt: params.alt,
  };
}

export async function updateMediaAsset(
  id: string,
  patch: Partial<Omit<MediaFileItem, 'id' | 'createdAt' | 'updatedAt' | 'isBundled'>>
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`media.php?id=${encodeURIComponent(id)}`, { method: 'PUT', body: patch });
    return;
  }
  await fs.updateAdminMediaFile(id, patch);
}

export async function deleteMediaAsset(id: string): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`media.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }
  await fs.deleteAdminMediaFile(id);
}

// ==========================================
// Admin Popups, Services, Reviews, Settings, Logs
// ==========================================

export async function loadAdminPopups(): Promise<PromotionalPopup[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: PromotionalPopup[] }>('popups.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminPopups();
}

export async function saveAdminPopup(
  popup: Omit<PromotionalPopup, 'id' | 'createdAt' | 'updatedAt'>,
  id?: string
): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ id: string }>(
      id ? `popups.php?id=${encodeURIComponent(id)}` : 'popups.php',
      { method: id ? 'PUT' : 'POST', body: popup }
    );
    return String(res.id ?? id ?? '');
  }
  if (id) {
    await fs.updateAdminPopup(id, popup);
    return id;
  }
  return fs.createAdminPopup(popup);
}

export async function removeAdminPopup(id: string): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`popups.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }
  await fs.deleteAdminPopup(id);
}

export async function loadAdminServices(): Promise<ServiceItem[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: ServiceItem[] }>('services.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminServices();
}

export async function saveAdminService(item: Omit<ServiceItem, 'id'>, id?: string): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ id: string }>(
      id ? `services.php?id=${encodeURIComponent(id)}` : 'services.php',
      { method: id ? 'PUT' : 'POST', body: item }
    );
    return String(res.id ?? id ?? '');
  }
  if (id) {
    await fs.updateAdminService(id, item);
    return id;
  }
  return fs.createAdminService(item);
}

export async function removeAdminService(id: string): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`services.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }
  await fs.deleteAdminService(id);
}

export async function loadAdminReviews(): Promise<ReviewSummary[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: ReviewSummary[] }>('reviews.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminReviews();
}

export async function saveAdminReview(item: Omit<ReviewSummary, 'id'>, id?: string): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ id: string }>(
      id ? `reviews.php?id=${encodeURIComponent(id)}` : 'reviews.php',
      { method: id ? 'PUT' : 'POST', body: item }
    );
    return String(res.id ?? id ?? '');
  }
  if (id) {
    await fs.updateAdminReview(id, item);
    return id;
  }
  return fs.createAdminReview(item);
}

export async function removeAdminReview(id: string): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`reviews.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }
  await fs.deleteAdminReview(id);
}

export async function saveSiteAndContactSettings(settings: SiteSettings): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch('settings.php', { method: 'PUT', body: settings });
    return;
  }
  await fs.saveAdminSiteSettings(settings);
}

export async function loadAdminActivityLogs(): Promise<AdminActivityLog[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: AdminActivityLog[] }>('auth.php?action=logs');
    return res.items ?? [];
  }
  return fs.fetchAdminActivityLogs();
}

export async function loadAdminModels(): Promise<ModelProfile[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: ModelProfile[] }>('models.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminModels();
}

export async function loadAdminPortfolio(): Promise<PortfolioItem[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: PortfolioItem[] }>('portfolio.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminPortfolio();
}

export async function loadAdminCastings(): Promise<CastingCall[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: CastingCall[] }>('castings.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminCastings();
}

export async function loadAdminApplications(): Promise<ModelApplication[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: ModelApplication[] }>('applications.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminApplications();
}

export async function loadAdminEnquiries(): Promise<ContactEnquiry[]> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ items: ContactEnquiry[] }>('enquiries.php');
    return res.items ?? [];
  }
  return fs.fetchAllAdminEnquiries();
}

export async function updateAppStatus(id: string, status: ApplicationStatus): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`applications.php?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: { status },
    });
    return;
  }
  await fs.updateApplicationStatus(id, status);
}

export async function updateEnquiry(
  id: string,
  patch: { status?: EnquiryStatus; isRead?: boolean }
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`enquiries.php?id=${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: patch,
    });
    return;
  }
  await fs.updateEnquiryRecord(id, patch);
}

export function slugifyText(input: string): string {
  return fs.slugify(input);
}

export async function saveAdminModel(
  model: Omit<ModelProfile, 'id'>,
  id?: string
): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ id?: string }>(
      id ? `models.php?id=${encodeURIComponent(id)}` : 'models.php',
      { method: id ? 'PUT' : 'POST', body: model }
    );
    return String(res.id ?? id ?? '');
  }
  if (id) {
    await fs.updateAdminModel(id, model);
    return id;
  }
  return fs.createAdminModel(model);
}

export async function patchAdminModel(
  id: string,
  patch: Partial<Omit<ModelProfile, 'id'>>
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`models.php?id=${encodeURIComponent(id)}`, { method: 'PUT', body: patch });
    return;
  }
  await fs.updateAdminModel(id, patch);
}

export async function removeAdminModel(id: string): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`models.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }
  await fs.deleteAdminModel(id);
}

export async function saveAdminPortfolio(item: Omit<PortfolioItem, 'id'>): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ id: string }>('portfolio.php', { method: 'POST', body: item });
    return String(res.id);
  }
  return fs.createAdminPortfolioItem(item);
}

export async function patchAdminPortfolio(
  id: string,
  patch: Partial<Omit<PortfolioItem, 'id'>>
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`portfolio.php?id=${encodeURIComponent(id)}`, { method: 'PUT', body: patch });
    return;
  }
  await fs.updateAdminPortfolioItem(id, patch);
}

export async function removeAdminPortfolio(id: string): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`portfolio.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }
  await fs.deleteAdminPortfolioItem(id);
}

export async function saveAdminCasting(
  call: Omit<CastingCall, 'id'>,
  id?: string
): Promise<string> {
  if (BACKEND_MODE === 'php') {
    const res = await phpFetch<{ id?: string }>(
      id ? `castings.php?id=${encodeURIComponent(id)}` : 'castings.php',
      { method: id ? 'PUT' : 'POST', body: call }
    );
    return String(res.id ?? id ?? '');
  }
  if (id) {
    await fs.updateAdminCasting(id, call);
    return id;
  }
  return fs.createAdminCasting(call);
}

export async function patchAdminCasting(
  id: string,
  patch: Partial<Omit<CastingCall, 'id'>>
): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`castings.php?id=${encodeURIComponent(id)}`, { method: 'PUT', body: patch });
    return;
  }
  await fs.updateAdminCasting(id, patch);
}

export async function removeAdminCasting(id: string): Promise<void> {
  if (BACKEND_MODE === 'php') {
    await phpFetch(`castings.php?id=${encodeURIComponent(id)}`, { method: 'DELETE' });
    return;
  }
  await fs.deleteAdminCasting(id);
}

