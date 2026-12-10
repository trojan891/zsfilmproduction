import type { SiteSettings } from '../types';

export const MEDIA_ASSETS = {
  heroModel: '/src/assets/images/hero_editorial_model_1796895755328.jpg',
  campaignPortrait: '/src/assets/images/campaign_portrait_1796895754587.jpg',
  menEditorial: '/src/assets/images/category_men_editorial_1796895759645.jpg',
  newFacesEditorial: '/src/assets/images/category_new_faces_1796895757544.jpg',
  studioBts: '/src/assets/images/studio_bts_editorial_1796895759236.jpg',
  castingBanner: '/src/assets/images/casting_cinematic_banner_1796895760051.jpg',
} as const;

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello ZSFilm Production! I am interested in your modelling and portfolio services. Please share more details.';

export const BUSINESS_LISTING_STATS = {
  rating: '4.8/5',
  totalRatings: 200,
  locationShort: 'Regent Park, Kolkata',
  locationFull: 'Regent Park, Kolkata, West Bengal, India',
  googleMapsDirectionsUrl:
    'https://www.google.com/maps/dir/?api=1&destination=82,+Regent+Place,+Regent+Park,+Kolkata+700040,+West+Bengal,+India',
};

/**
 * Central authoritative settings for ZSFilm Production.
 * Preconfigured with official contact details and editable from Admin -> Contact Settings & Website Settings.
 */
export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'ZSFilm Production',
  displayLogo: 'ZSFILM',
  address: '82, Regent Place, Regent Park, Kolkata – 700040, West Bengal, India',
  workingHours: 'Monday–Sunday, 10:00 AM–8:00 PM (subject to confirmation)',
  phoneNumber: '+91 8910459607',
  whatsappNumber: '+91 8910459607',
  whatsappMessage: DEFAULT_WHATSAPP_MESSAGE,
  email: 'zsfilmproduction@gmail.com',
  instagramUrl: '',
  facebookUrl: '',
  youtubeUrl: '',
  googleMapsUrl: BUSINESS_LISTING_STATS.googleMapsDirectionsUrl,
  reviewsListingUrl: '',
  showFloatingContactWidget: true,
  heroKicker: 'WHERE TALENT\nMEETS\nOPPORTUNITY.',
  heroTagline: 'FASHION\nTALENT\nCREATIVITY',
  heroImage: MEDIA_ASSETS.heroModel,
  campaignImage: MEDIA_ASSETS.campaignPortrait,
  seoTitle: 'ZSFilm Production | Modelling Agency & Portfolio Studio in Kolkata',
  seoDescription:
    'Explore ZSFilm Production, a modelling agency and professional modelling portfolio studio located in Regent Park, Kolkata.',
  enableOptionalServices: false,
};

/** Normalize phone digits for tel: links */
export function buildTelUrl(phone?: string): string {
  const cleaned = (phone ?? '').replace(/[^+\d]/g, '');
  return cleaned ? `tel:${cleaned}` : '';
}

/** Build a direct WhatsApp click-to-chat URL with pre-filled message */
export function buildWhatsAppUrl(whatsappNumber?: string, message?: string): string {
  const digits = (whatsappNumber ?? '').replace(/[^\d]/g, '');
  if (!digits) return '';
  const text = (message ?? DEFAULT_WHATSAPP_MESSAGE).trim();
  return text
    ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}`
    : `https://wa.me/${digits}`;
}

/** Build a safe mailto: link */
export function buildMailtoUrl(email?: string, subject?: string): string {
  const clean = (email ?? '').trim();
  if (!clean || !clean.includes('@')) return '';
  return subject
    ? `mailto:${clean}?subject=${encodeURIComponent(subject)}`
    : `mailto:${clean}`;
}

/** Validate href to prevent javascript: or unsafe URI schemes */
export function sanitizeHref(url?: string): string {
  const trimmed = (url ?? '').trim();
  if (!trimmed) return '#';
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return trimmed;
  if (/^(https?:|mailto:|tel:)/i.test(trimmed)) return trimmed;
  return '#';
}
