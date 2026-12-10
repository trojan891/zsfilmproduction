import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from './firebase';
import { mergeWithDefaultCms } from '../data/defaultCmsConfig';
import type {
  AdminActivityLog,
  AdminUserRecord,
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

function clampString(value: string | undefined, maxLen: number): string {
  return (value ?? '').trim().slice(0, maxLen);
}

export function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 120) || 'profile'
  );
}

// ==========================================
// Public Reads
// ==========================================

export async function fetchPublishedModels(): Promise<ModelProfile[]> {
  const path = 'models';
  try {
    const q = query(collection(db, path), where('isPublished', '==', true), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ModelProfile, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPublishedPortfolio(): Promise<PortfolioItem[]> {
  const path = 'portfolio';
  try {
    const q = query(collection(db, path), where('isPublished', '==', true), limit(80));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioItem, 'id'>) }))
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchOpenCastings(): Promise<CastingCall[]> {
  const path = 'castings';
  try {
    const q = query(collection(db, path), where('status', '==', 'Open'), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CastingCall, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchSiteSettings(): Promise<Partial<SiteSettings> | null> {
  const path = 'settings/site';
  try {
    const snap = await getDoc(doc(db, 'settings', 'site'));
    if (!snap.exists()) return null;
    return snap.data() as Partial<SiteSettings>;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function fetchPublishedCmsConfig(): Promise<CmsSiteConfig> {
  const path = 'cms/published';
  try {
    const snap = await getDoc(doc(db, 'cms', 'published'));
    if (!snap.exists()) return mergeWithDefaultCms(null);
    const raw = snap.data()?.payload;
    if (typeof raw !== 'string') return mergeWithDefaultCms(null);
    return mergeWithDefaultCms(JSON.parse(raw) as Partial<CmsSiteConfig>);
  } catch {
    return mergeWithDefaultCms(null);
  }
}

export async function fetchPublishedServices(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const q = query(collection(db, path), where('isPublished', '==', true), limit(40));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  } catch {
    return [];
  }
}

export async function fetchPublishedReviews(): Promise<ReviewSummary[]> {
  const path = 'reviews';
  try {
    const q = query(collection(db, path), where('isPublished', '==', true), limit(40));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewSummary, 'id'>) }))
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  } catch {
    return [];
  }
}

export async function fetchEnabledPopups(): Promise<PromotionalPopup[]> {
  const path = 'popups';
  try {
    const q = query(collection(db, path), where('enabled', '==', true), limit(20));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PromotionalPopup, 'id'>) }))
      .sort((a, b) => (a.priority ?? 10) - (b.priority ?? 10));
  } catch {
    return [];
  }
}

export async function recordPopupAnalyticsEvent(
  popupId: string,
  eventType: 'impression' | 'click' | 'dismiss'
): Promise<void> {
  if (!popupId || popupId.startsWith('template-')) return;
  try {
    const field =
      eventType === 'impression'
        ? 'impressions'
        : eventType === 'click'
          ? 'ctaClicks'
          : 'dismissals';
    await updateDoc(doc(db, 'popups', popupId), {
      [field]: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking analytics increment
  }
}

// ==========================================
// Public Submissions (Write-Only PII)
// ==========================================

export async function submitContactEnquiry(payload: {
  fullName: string;
  email: string;
  phone?: string;
  serviceInterest: string;
  subject?: string;
  message: string;
  privacyConsent: boolean;
}): Promise<string> {
  const path = 'enquiries';
  try {
    const docData = {
      fullName: clampString(payload.fullName, 120),
      email: clampString(payload.email, 160),
      phone: clampString(payload.phone, 30),
      serviceInterest: clampString(payload.serviceInterest, 120),
      subject: clampString(payload.subject, 160),
      message: clampString(payload.message, 2000),
      privacyConsent: Boolean(payload.privacyConsent),
      isRead: false,
      status: 'New' as EnquiryStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, path), docData);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function submitModelApplication(payload: {
  fullName: string;
  age: number;
  city: string;
  email: string;
  phone: string;
  experienceLevel: string;
  categories: string[];
  portfolioLink?: string;
  introduction: string;
  headshotName: string;
  fullLengthName: string;
  existingPortfolioName?: string;
  privacyConsent: boolean;
  photoPermissionConsent: boolean;
  isUnder18: boolean;
  guardianName?: string;
  guardianContact?: string;
  guardianConsent: boolean;
}): Promise<string> {
  const path = 'applications';
  try {
    const docData = {
      fullName: clampString(payload.fullName, 120),
      age: Number(payload.age),
      city: clampString(payload.city, 100),
      email: clampString(payload.email, 160),
      phone: clampString(payload.phone, 30),
      experienceLevel: clampString(payload.experienceLevel, 80),
      categories: payload.categories.slice(0, 8),
      portfolioLink: clampString(payload.portfolioLink, 300),
      introduction: clampString(payload.introduction, 1500),
      headshotName: clampString(payload.headshotName, 180),
      fullLengthName: clampString(payload.fullLengthName, 180),
      existingPortfolioName: clampString(payload.existingPortfolioName, 180),
      privacyConsent: Boolean(payload.privacyConsent),
      photoPermissionConsent: Boolean(payload.photoPermissionConsent),
      isUnder18: Boolean(payload.isUnder18),
      guardianName: clampString(payload.guardianName, 120),
      guardianContact: clampString(payload.guardianContact, 120),
      guardianConsent: Boolean(payload.guardianConsent),
      status: 'Pending' as ApplicationStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    const ref = await addDoc(collection(db, path), docData);
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

// ==========================================
// Admin CMS (Draft, Publish, Versions)
// ==========================================

export async function fetchAdminCmsDraft(): Promise<CmsSiteConfig> {
  try {
    const draftSnap = await getDoc(doc(db, 'cms', 'draft'));
    if (draftSnap.exists() && typeof draftSnap.data()?.payload === 'string') {
      return mergeWithDefaultCms(JSON.parse(draftSnap.data().payload) as Partial<CmsSiteConfig>);
    }
    return await fetchPublishedCmsConfig();
  } catch {
    return mergeWithDefaultCms(null);
  }
}

export async function saveAdminCmsDraft(
  config: CmsSiteConfig,
  actorEmail: string,
  versionLabel?: string
): Promise<void> {
  const path = 'cms/draft';
  const payload = JSON.stringify({ ...config, updatedAt: new Date().toISOString() });
  try {
    await setDoc(doc(db, 'cms', 'draft'), {
      payload,
      updatedBy: clampString(actorEmail, 160),
      updatedAt: serverTimestamp(),
    });
    if (versionLabel) {
      await addDoc(collection(db, 'cms_versions'), {
        label: clampString(versionLabel, 160),
        status: 'draft',
        payload,
        createdBy: clampString(actorEmail, 160),
        createdAt: serverTimestamp(),
      });
    }
    await logAdminActivity(actorEmail, 'Saved CMS Draft', versionLabel || 'Visual Website Editor');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function publishAdminCmsConfig(
  config: CmsSiteConfig,
  actorEmail: string,
  versionLabel?: string
): Promise<void> {
  const path = 'cms/published';
  const payload = JSON.stringify({ ...config, updatedAt: new Date().toISOString() });
  const label = clampString(
    versionLabel || `Published ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
    160
  );
  try {
    await Promise.all([
      setDoc(doc(db, 'cms', 'published'), {
        payload,
        updatedBy: clampString(actorEmail, 160),
        updatedAt: serverTimestamp(),
      }),
      setDoc(doc(db, 'cms', 'draft'), {
        payload,
        updatedBy: clampString(actorEmail, 160),
        updatedAt: serverTimestamp(),
      }),
      addDoc(collection(db, 'cms_versions'), {
        label,
        status: 'published',
        payload,
        createdBy: clampString(actorEmail, 160),
        createdAt: serverTimestamp(),
      }),
    ]);
    await logAdminActivity(actorEmail, 'Published Website CMS', label);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function fetchAdminCmsVersions(): Promise<CmsVersionRecord[]> {
  const path = 'cms_versions';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(25));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      let parsed: CmsSiteConfig;
      try {
        parsed = mergeWithDefaultCms(JSON.parse(String(data.payload || '{}')) as Partial<CmsSiteConfig>);
      } catch {
        parsed = mergeWithDefaultCms(null);
      }
      return {
        id: d.id,
        label: String(data.label || 'Saved Snapshot'),
        status: (data.status === 'published' ? 'published' : 'draft') as 'draft' | 'published',
        config: parsed,
        createdBy: String(data.createdBy || 'Admin'),
        createdAt: data.createdAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

// ==========================================
// Admin Media Library
// ==========================================

export async function fetchAllAdminMedia(): Promise<MediaFileItem[]> {
  const path = 'media';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(120));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MediaFileItem, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminMediaFile(
  item: Omit<MediaFileItem, 'id' | 'createdAt' | 'updatedAt' | 'isBundled'>
): Promise<string> {
  const path = 'media';
  try {
    const ref = await addDoc(collection(db, path), {
      name: clampString(item.name, 180),
      category: item.category as MediaCategory,
      url: clampString(item.url, 260000),
      mimeType: clampString(item.mimeType, 60),
      sizeBytes: Math.max(0, Math.min(10485760, Number(item.sizeBytes) || 0)),
      width: Math.max(0, Math.min(12000, Number(item.width) || 0)),
      height: Math.max(0, Math.min(12000, Number(item.height) || 0)),
      alt: clampString(item.alt, 240),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminMediaFile(
  id: string,
  patch: Partial<Omit<MediaFileItem, 'id' | 'createdAt' | 'updatedAt' | 'isBundled'>>
): Promise<void> {
  const path = `media/${id}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.name !== undefined) payload.name = clampString(patch.name, 180);
    if (patch.category !== undefined) payload.category = patch.category;
    if (patch.url !== undefined) payload.url = clampString(patch.url, 260000);
    if (patch.mimeType !== undefined) payload.mimeType = clampString(patch.mimeType, 60);
    if (patch.sizeBytes !== undefined) payload.sizeBytes = Number(patch.sizeBytes) || 0;
    if (patch.width !== undefined) payload.width = Number(patch.width) || 0;
    if (patch.height !== undefined) payload.height = Number(patch.height) || 0;
    if (patch.alt !== undefined) payload.alt = clampString(patch.alt, 240);
    await updateDoc(doc(db, 'media', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminMediaFile(id: string): Promise<void> {
  const path = `media/${id}`;
  try {
    await deleteDoc(doc(db, 'media', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Admin Models
// ==========================================

export async function fetchAllAdminModels(): Promise<ModelProfile[]> {
  const path = 'models';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ModelProfile, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminModel(
  model: Omit<ModelProfile, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const path = 'models';
  try {
    const ref = await addDoc(collection(db, path), {
      name: clampString(model.name, 120),
      slug: slugify(model.slug || model.name),
      category: model.category,
      categories: (model.categories ?? [model.category]).slice(0, 8),
      bio: clampString(model.bio, 1200),
      experience: clampString(model.experience, 120),
      height: clampString(model.height, 40),
      location: clampString(model.location, 120),
      coverImage: clampString(model.coverImage, 260000),
      gallery: (model.gallery ?? [model.coverImage]).slice(0, 12),
      isPublished: Boolean(model.isPublished),
      isDemo: Boolean(model.isDemo),
      consentConfirmed: Boolean(model.consentConfirmed),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminModel(
  id: string,
  model: Partial<Omit<ModelProfile, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `models/${id}`;
  try {
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (model.name !== undefined) updatePayload.name = clampString(model.name, 120);
    if (model.slug !== undefined) updatePayload.slug = slugify(model.slug);
    if (model.category !== undefined) updatePayload.category = model.category;
    if (model.categories !== undefined) updatePayload.categories = model.categories.slice(0, 8);
    if (model.bio !== undefined) updatePayload.bio = clampString(model.bio, 1200);
    if (model.experience !== undefined) updatePayload.experience = clampString(model.experience, 120);
    if (model.height !== undefined) updatePayload.height = clampString(model.height, 40);
    if (model.location !== undefined) updatePayload.location = clampString(model.location, 120);
    if (model.coverImage !== undefined) updatePayload.coverImage = clampString(model.coverImage, 260000);
    if (model.gallery !== undefined) updatePayload.gallery = model.gallery.slice(0, 12);
    if (model.isPublished !== undefined) updatePayload.isPublished = Boolean(model.isPublished);
    if (model.isDemo !== undefined) updatePayload.isDemo = Boolean(model.isDemo);
    if (model.consentConfirmed !== undefined)
      updatePayload.consentConfirmed = Boolean(model.consentConfirmed);

    await updateDoc(doc(db, 'models', id), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminModel(id: string): Promise<void> {
  const path = `models/${id}`;
  try {
    await deleteDoc(doc(db, 'models', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Admin Portfolio
// ==========================================

export async function fetchAllAdminPortfolio(): Promise<PortfolioItem[]> {
  const path = 'portfolio';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PortfolioItem, 'id'>) }))
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminPortfolioItem(
  item: Omit<PortfolioItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const path = 'portfolio';
  try {
    const ref = await addDoc(collection(db, path), {
      title: clampString(item.title, 140),
      category: item.category,
      imageUrl: clampString(item.imageUrl, 260000),
      caption: clampString(item.caption, 500),
      credits: clampString(item.credits, 240),
      orderIndex: Number(item.orderIndex) || 1,
      isPublished: Boolean(item.isPublished),
      isDemo: Boolean(item.isDemo),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminPortfolioItem(
  id: string,
  item: Partial<Omit<PortfolioItem, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `portfolio/${id}`;
  try {
    const updatePayload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (item.title !== undefined) updatePayload.title = clampString(item.title, 140);
    if (item.category !== undefined) updatePayload.category = item.category;
    if (item.imageUrl !== undefined) updatePayload.imageUrl = clampString(item.imageUrl, 260000);
    if (item.caption !== undefined) updatePayload.caption = clampString(item.caption, 500);
    if (item.credits !== undefined) updatePayload.credits = clampString(item.credits, 240);
    if (item.orderIndex !== undefined) updatePayload.orderIndex = Number(item.orderIndex);
    if (item.isPublished !== undefined) updatePayload.isPublished = Boolean(item.isPublished);
    if (item.isDemo !== undefined) updatePayload.isDemo = Boolean(item.isDemo);

    await updateDoc(doc(db, 'portfolio', id), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminPortfolioItem(id: string): Promise<void> {
  const path = `portfolio/${id}`;
  try {
    await deleteDoc(doc(db, 'portfolio', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Admin Castings
// ==========================================

export async function fetchAllAdminCastings(): Promise<CastingCall[]> {
  const path = 'castings';
  try {
    const snap = await getDocs(query(collection(db, path), limit(100)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CastingCall, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminCasting(
  casting: Omit<CastingCall, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const path = 'castings';
  try {
    const ref = await addDoc(collection(db, path), {
      title: clampString(casting.title, 160),
      category: clampString(casting.category, 80),
      description: clampString(casting.description, 1500),
      requirements: clampString(casting.requirements, 1000),
      location: clampString(casting.location, 140),
      deadline: clampString(casting.deadline, 40),
      status: casting.status,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminCasting(
  id: string,
  casting: Partial<Omit<CastingCall, 'id' | 'createdAt' | 'updatedAt'>>
): Promise<void> {
  const path = `castings/${id}`;
  try {
    const updatePayload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (casting.title !== undefined) updatePayload.title = clampString(casting.title, 160);
    if (casting.category !== undefined) updatePayload.category = clampString(casting.category, 80);
    if (casting.description !== undefined)
      updatePayload.description = clampString(casting.description, 1500);
    if (casting.requirements !== undefined)
      updatePayload.requirements = clampString(casting.requirements, 1000);
    if (casting.location !== undefined) updatePayload.location = clampString(casting.location, 140);
    if (casting.deadline !== undefined) updatePayload.deadline = clampString(casting.deadline, 40);
    if (casting.status !== undefined) updatePayload.status = casting.status;

    await updateDoc(doc(db, 'castings', id), updatePayload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminCasting(id: string): Promise<void> {
  const path = `castings/${id}`;
  try {
    await deleteDoc(doc(db, 'castings', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Admin Services & Reviews
// ==========================================

export async function fetchAllAdminServices(): Promise<ServiceItem[]> {
  const path = 'services';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ServiceItem, 'id'>) }))
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminService(
  item: Omit<ServiceItem, 'id'>
): Promise<string> {
  const path = 'services';
  try {
    const ref = await addDoc(collection(db, path), {
      index: clampString(item.index, 10) || '01',
      title: clampString(item.title, 140),
      shortDescription: clampString(item.shortDescription, 400),
      details: clampString(item.details, 1500),
      deliverables: (item.deliverables ?? []).slice(0, 12),
      imageUrl: clampString(item.imageUrl, 260000),
      isOptional: Boolean(item.isOptional),
      isPublished: item.isPublished !== false,
      orderIndex: Number(item.orderIndex) || 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminService(
  id: string,
  patch: Partial<Omit<ServiceItem, 'id'>>
): Promise<void> {
  const path = `services/${id}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.index !== undefined) payload.index = clampString(patch.index, 10);
    if (patch.title !== undefined) payload.title = clampString(patch.title, 140);
    if (patch.shortDescription !== undefined)
      payload.shortDescription = clampString(patch.shortDescription, 400);
    if (patch.details !== undefined) payload.details = clampString(patch.details, 1500);
    if (patch.deliverables !== undefined) payload.deliverables = patch.deliverables.slice(0, 12);
    if (patch.imageUrl !== undefined) payload.imageUrl = clampString(patch.imageUrl, 260000);
    if (patch.isOptional !== undefined) payload.isOptional = Boolean(patch.isOptional);
    if (patch.isPublished !== undefined) payload.isPublished = Boolean(patch.isPublished);
    if (patch.orderIndex !== undefined) payload.orderIndex = Number(patch.orderIndex) || 1;
    await updateDoc(doc(db, 'services', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminService(id: string): Promise<void> {
  const path = `services/${id}`;
  try {
    await deleteDoc(doc(db, 'services', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllAdminReviews(): Promise<ReviewSummary[]> {
  const path = 'reviews';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ReviewSummary, 'id'>) }))
      .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAdminReview(item: Omit<ReviewSummary, 'id'>): Promise<string> {
  const path = 'reviews';
  try {
    const ref = await addDoc(collection(db, path), {
      author: clampString(item.author, 120),
      date: clampString(item.date, 60),
      summary: clampString(item.summary, 800),
      rating: Math.max(1, Math.min(5, Number(item.rating) || 5)),
      isPublished: item.isPublished !== false,
      orderIndex: Number(item.orderIndex) || 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminReview(
  id: string,
  patch: Partial<Omit<ReviewSummary, 'id'>>
): Promise<void> {
  const path = `reviews/${id}`;
  try {
    const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (patch.author !== undefined) payload.author = clampString(patch.author, 120);
    if (patch.date !== undefined) payload.date = clampString(patch.date, 60);
    if (patch.summary !== undefined) payload.summary = clampString(patch.summary, 800);
    if (patch.rating !== undefined) payload.rating = Math.max(1, Math.min(5, Number(patch.rating)));
    if (patch.isPublished !== undefined) payload.isPublished = Boolean(patch.isPublished);
    if (patch.orderIndex !== undefined) payload.orderIndex = Number(patch.orderIndex) || 1;
    await updateDoc(doc(db, 'reviews', id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminReview(id: string): Promise<void> {
  const path = `reviews/${id}`;
  try {
    await deleteDoc(doc(db, 'reviews', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Admin Promotional Popups
// ==========================================

export async function fetchAllAdminPopups(): Promise<PromotionalPopup[]> {
  const path = 'popups';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PromotionalPopup, 'id'>) }))
      .sort((a, b) => (a.priority ?? 10) - (b.priority ?? 10));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

function serializePopupFields(popup: Omit<PromotionalPopup, 'id' | 'createdAt' | 'updatedAt'>) {
  return {
    name: clampString(popup.name, 140),
    template: popup.template,
    badgeText: clampString(popup.badgeText, 80),
    heading: clampString(popup.heading, 160),
    subheading: clampString(popup.subheading, 160),
    description: clampString(popup.description, 600),
    discountBadge: clampString(popup.discountBadge, 60),
    promoCode: clampString(popup.promoCode, 40),
    ctaLabel: clampString(popup.ctaLabel, 80),
    ctaLink: clampString(popup.ctaLink, 500),
    imageUrl: clampString(popup.imageUrl, 260000),
    mobileImageUrl: clampString(popup.mobileImageUrl, 260000),
    backgroundColor: clampString(popup.backgroundColor, 30) || '#080808',
    textColor: clampString(popup.textColor, 30) || '#FFFFFF',
    dimension: popup.dimension || 'standard',
    showCountdown: Boolean(popup.showCountdown),
    animation: popup.animation || 'scale',
    showCloseButton: popup.showCloseButton !== false,
    enabled: Boolean(popup.enabled),
    startDate: clampString(popup.startDate, 20),
    startTime: clampString(popup.startTime, 10) || '00:00',
    endDate: clampString(popup.endDate, 20),
    endTime: clampString(popup.endTime, 10) || '23:59',
    status: popup.status,
    triggerType: popup.triggerType || 'delay',
    triggerDelaySeconds: Math.max(0, Math.min(300, Number(popup.triggerDelaySeconds) || 0)),
    triggerScrollPercent: Math.max(0, Math.min(100, Number(popup.triggerScrollPercent) || 0)),
    deviceTarget: popup.deviceTarget || 'all',
    targetPages: (popup.targetPages?.length ? popup.targetPages : ['all']).slice(0, 20),
    frequency: popup.frequency || 'session',
    priority: Math.max(1, Math.min(100, Number(popup.priority) || 1)),
    impressions: Math.max(0, Number(popup.impressions) || 0),
    ctaClicks: Math.max(0, Number(popup.ctaClicks) || 0),
    dismissals: Math.max(0, Number(popup.dismissals) || 0),
  };
}

export async function createAdminPopup(
  popup: Omit<PromotionalPopup, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const path = 'popups';
  try {
    const ref = await addDoc(collection(db, path), {
      ...serializePopupFields(popup),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateAdminPopup(
  id: string,
  popup: Omit<PromotionalPopup, 'id' | 'createdAt' | 'updatedAt'>
): Promise<void> {
  const path = `popups/${id}`;
  try {
    await updateDoc(doc(db, 'popups', id), {
      ...serializePopupFields(popup),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteAdminPopup(id: string): Promise<void> {
  const path = `popups/${id}`;
  try {
    await deleteDoc(doc(db, 'popups', id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// Admin Applications & Enquiries
// ==========================================

export async function fetchAllAdminApplications(): Promise<ModelApplication[]> {
  const path = 'applications';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(100))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ModelApplication, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<void> {
  const path = `applications/${id}`;
  try {
    await updateDoc(doc(db, 'applications', id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function fetchAllAdminEnquiries(): Promise<ContactEnquiry[]> {
  const path = 'enquiries';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(100))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ContactEnquiry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateEnquiryRecord(
  id: string,
  patch: { status?: EnquiryStatus; isRead?: boolean }
): Promise<void> {
  const path = `enquiries/${id}`;
  try {
    await updateDoc(doc(db, 'enquiries', id), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// ==========================================
// Admin Site & Contact Settings
// ==========================================

export async function saveAdminSiteSettings(settings: SiteSettings): Promise<void> {
  const path = 'settings/site';
  try {
    await setDoc(doc(db, 'settings', 'site'), {
      brandName: clampString(settings.brandName, 120),
      displayLogo: clampString(settings.displayLogo, 40),
      address: clampString(settings.address, 300),
      workingHours: clampString(settings.workingHours, 140),
      phoneNumber: clampString(settings.phoneNumber, 40),
      whatsappNumber: clampString(settings.whatsappNumber, 40),
      whatsappMessage: clampString(settings.whatsappMessage, 400),
      email: clampString(settings.email, 160),
      instagramUrl: clampString(settings.instagramUrl, 300),
      facebookUrl: clampString(settings.facebookUrl, 300),
      youtubeUrl: clampString(settings.youtubeUrl, 300),
      googleMapsUrl: clampString(settings.googleMapsUrl, 500),
      reviewsListingUrl: clampString(settings.reviewsListingUrl, 300),
      showFloatingContactWidget: settings.showFloatingContactWidget !== false,
      heroKicker: clampString(settings.heroKicker, 160),
      heroTagline: clampString(settings.heroTagline, 160),
      heroImage: clampString(settings.heroImage, 260000),
      campaignImage: clampString(settings.campaignImage, 260000),
      seoTitle: clampString(settings.seoTitle, 160),
      seoDescription: clampString(settings.seoDescription, 300),
      enableOptionalServices: Boolean(settings.enableOptionalServices),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// ==========================================
// Admin Activity Logs & Role Registry
// ==========================================

export async function logAdminActivity(
  actorEmail: string,
  action: string,
  target: string
): Promise<void> {
  try {
    await addDoc(collection(db, 'activity_logs'), {
      actorEmail: clampString(actorEmail || 'admin', 160),
      action: clampString(action, 120),
      target: clampString(target, 200),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Audit logging should not block the primary operation
  }
}

export async function fetchAdminActivityLogs(): Promise<AdminActivityLog[]> {
  const path = 'activity_logs';
  try {
    const snap = await getDocs(
      query(collection(db, path), orderBy('createdAt', 'desc'), limit(40))
    );
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminActivityLog, 'id'>) }));
  } catch {
    return [];
  }
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  const path = 'admins';
  try {
    const snap = await getDocs(query(collection(db, path), limit(30)));
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AdminUserRecord, 'id'>) }));
  } catch {
    return [];
  }
}

export async function addAdminUserRecord(uid: string, email: string): Promise<void> {
  const cleanUid = uid.trim();
  if (!/^[a-zA-Z0-9_-]{4,128}$/.test(cleanUid)) {
    throw new Error('Firebase UID must be 4-128 alphanumeric characters.');
  }
  await setDoc(doc(db, 'admins', cleanUid), {
    email: clampString(email, 160),
    role: 'admin',
    addedAt: serverTimestamp(),
  });
}

export async function removeAdminUserRecord(uid: string): Promise<void> {
  await deleteDoc(doc(db, 'admins', uid));
}
