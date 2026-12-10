export type ModelCategory = 'Men' | 'Women' | 'New Faces';

export interface ModelProfile {
  id: string;
  name: string;
  slug: string;
  category: ModelCategory;
  categories?: string[];
  bio: string;
  experience: string;
  height?: string;
  location?: string;
  coverImage: string;
  gallery?: string[];
  isPublished: boolean;
  isDemo?: boolean;
  consentConfirmed: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type PortfolioCategory =
  | 'Fashion'
  | 'Portraits'
  | 'Studio'
  | 'Editorial'
  | 'Behind the Scenes';

export interface PortfolioItem {
  id: string;
  title: string;
  category: PortfolioCategory;
  imageUrl: string;
  caption?: string;
  credits?: string;
  orderIndex: number;
  isPublished: boolean;
  isDemo?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CastingCall {
  id: string;
  title: string;
  category: string;
  description: string;
  requirements?: string;
  location?: string;
  deadline?: string;
  status: 'Open' | 'Closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type ApplicationStatus = 'Pending' | 'Under Review' | 'Shortlisted' | 'Rejected';

export interface ModelApplication {
  id: string;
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
  headshotPreview?: string;
  fullLengthName: string;
  fullLengthPreview?: string;
  existingPortfolioName?: string;
  privacyConsent: boolean;
  photoPermissionConsent: boolean;
  isUnder18: boolean;
  guardianName?: string;
  guardianContact?: string;
  guardianConsent: boolean;
  status: ApplicationStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export type EnquiryStatus = 'New' | 'In Progress' | 'Responded' | 'Archived';

export interface ContactEnquiry {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  serviceInterest: string;
  subject?: string;
  message: string;
  privacyConsent: boolean;
  isRead: boolean;
  status: EnquiryStatus;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SiteSettings {
  brandName: string;
  displayLogo: string;
  address: string;
  workingHours: string;
  phoneNumber: string;
  whatsappNumber: string;
  whatsappMessage: string;
  email: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  googleMapsUrl: string;
  reviewsListingUrl: string;
  showFloatingContactWidget: boolean;
  heroKicker: string;
  heroTagline: string;
  heroImage: string;
  campaignImage: string;
  seoTitle: string;
  seoDescription: string;
  enableOptionalServices: boolean;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  shortDescription: string;
  details: string;
  deliverables: string[];
  imageUrl: string;
  isOptional?: boolean;
  isPublished?: boolean;
  orderIndex?: number;
}

export interface ReviewSummary {
  id: string;
  author: string;
  date: string;
  summary: string;
  rating: number;
  isPublished?: boolean;
  orderIndex?: number;
}

/* ===========================
   Visual Website Editor (CMS)
   =========================== */

export type CmsPageId =
  | 'home'
  | 'about'
  | 'models'
  | 'services'
  | 'portfolio'
  | 'casting'
  | 'contact';

export type TextFontSizeToken = 'xs' | 'sm' | 'base' | 'lg' | 'xl' | '2xl' | '3xl' | 'display';
export type TextFontWeightToken = 'normal' | 'medium' | 'semibold' | 'bold' | 'black';
export type TextAlignToken = 'left' | 'center' | 'right';
export type LetterSpacingToken = 'tight' | 'normal' | 'wide' | 'editorial';
export type LineHeightToken = 'tight' | 'snug' | 'normal' | 'relaxed';

export interface TextStyleConfig {
  fontSize?: TextFontSizeToken;
  fontWeight?: TextFontWeightToken;
  textAlign?: TextAlignToken;
  color?: string;
  letterSpacing?: LetterSpacingToken;
  lineHeight?: LineHeightToken;
}

export interface CmsTextEntry {
  value: string;
  style?: TextStyleConfig;
}

export type ImageFitToken = 'cover' | 'contain';
export type ImageAlignToken = 'left' | 'center' | 'right';

export interface CmsImageEntry {
  url: string;
  alt: string;
  focalX: number; // 0 to 100
  focalY: number; // 0 to 100
  opacity: number; // 20 to 100
  objectFit: ImageFitToken;
  alignment: ImageAlignToken;
  removed?: boolean;
  optional?: boolean;
}

export type SectionBgToken = 'default' | 'canvas' | 'surface' | 'banner' | 'dark';
export type SectionSpacingToken = 'compact' | 'normal' | 'spacious';

export interface CmsSectionConfig {
  id: string;
  pageId: CmsPageId;
  label: string;
  visible: boolean;
  order: number;
  background: SectionBgToken;
  spacing: SectionSpacingToken;
  primaryCtaLabel?: string;
  primaryCtaLink?: string;
  secondaryCtaLabel?: string;
  secondaryCtaLink?: string;
}

export interface CmsPageSeo {
  title: string;
  description: string;
}

export interface CmsSiteConfig {
  sections: CmsSectionConfig[];
  texts: Record<string, CmsTextEntry>;
  images: Record<string, CmsImageEntry>;
  navLabels: Record<string, string>;
  seo: Record<CmsPageId, CmsPageSeo>;
  updatedAt?: string;
}

export interface CmsVersionRecord {
  id: string;
  label: string;
  status: 'draft' | 'published';
  config: CmsSiteConfig;
  createdBy: string;
  createdAt?: unknown;
}

/* ===========================
   Central Media Library
   =========================== */

export type MediaCategory =
  | 'Hero Images'
  | 'Models'
  | 'Portfolio'
  | 'Services'
  | 'Banners'
  | 'Offers'
  | 'Behind the Scenes'
  | 'Logos'
  | 'Other';

export interface MediaFileItem {
  id: string;
  name: string;
  category: MediaCategory;
  url: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  alt: string;
  isBundled?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

/* ===========================
   Promotional Offers & Popups
   =========================== */

export type PopupTemplateId = 'editorial-split' | 'minimal-center' | 'cinematic-campaign';
export type PopupStatus = 'Draft' | 'Scheduled' | 'Active' | 'Expired' | 'Disabled';
export type PopupTriggerType = 'immediate' | 'delay' | 'scroll';
export type PopupDeviceTarget = 'all' | 'desktop' | 'mobile';
export type PopupFrequency = 'session' | 'daily' | 'every_visit';
export type PopupDimension = 'compact' | 'standard' | 'wide';
export type PopupAnimation = 'fade' | 'slide-up' | 'scale';

export interface PromotionalPopup {
  id: string;
  name: string;
  template: PopupTemplateId;
  badgeText: string;
  heading: string;
  subheading: string;
  description: string;
  discountBadge: string;
  promoCode: string;
  ctaLabel: string;
  ctaLink: string;
  imageUrl: string;
  mobileImageUrl: string;
  backgroundColor: string;
  textColor: string;
  dimension: PopupDimension;
  showCountdown: boolean;
  animation: PopupAnimation;
  showCloseButton: boolean;
  // Scheduling (Asia/Kolkata IST)
  enabled: boolean;
  startDate: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endDate: string; // YYYY-MM-DD
  endTime: string; // HH:mm
  status: PopupStatus;
  // Display rules
  triggerType: PopupTriggerType;
  triggerDelaySeconds: number;
  triggerScrollPercent: number;
  deviceTarget: PopupDeviceTarget;
  targetPages: string[]; // ['all'] or ['/','/services',...]
  frequency: PopupFrequency;
  priority: number; // 1 = highest
  // Analytics
  impressions: number;
  ctaClicks: number;
  dismissals: number;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminActivityLog {
  id: string;
  actorEmail: string;
  action: string;
  target: string;
  createdAt?: unknown;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  role: 'admin';
  addedAt?: unknown;
}
