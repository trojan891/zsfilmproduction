import type { ServiceItem } from '../types';
import { MEDIA_ASSETS } from './siteSettings';

export const CORE_SERVICES: ServiceItem[] = [
  {
    id: 'modelling-portfolio-services',
    index: '01',
    title: 'Modelling Portfolio Services',
    shortDescription:
      'Structured editorial and commercial portfolio creation tailored for aspiring and established models.',
    details:
      'A disciplined portfolio is the cornerstone of any modelling career. At our Regent Park studio in Kolkata, we plan lookbooks, styling direction, and curated frame sequences that highlight versatility across fashion, print, and editorial formats.',
    deliverables: [
      'Creative direction and look planning',
      'Curated monochrome and colour editorial frames',
      'Digital portfolio book formatted for agency submissions',
      'Guided posing and camera presence coaching',
    ],
    imageUrl: MEDIA_ASSETS.heroModel,
  },
  {
    id: 'modelling-agency-services',
    index: '02',
    title: 'Modelling Agency Services',
    shortDescription:
      'Talent presentation, profile curation, and structured representation enquiries for Kolkata and regional projects.',
    details:
      'ZSFilm Production serves as a platform connecting emerging and professional talent with modelling enquiries. We maintain transparent profile presentation and consent-first talent records.',
    deliverables: [
      'Consent-verified model profile presentation',
      'Category placement across Men, Women, and New Faces',
      'Casting readiness and comp-card guidance',
      'Direct agency booking enquiry coordination',
    ],
    imageUrl: MEDIA_ASSETS.menEditorial,
  },
  {
    id: 'professional-portfolio-photography',
    index: '03',
    title: 'Professional Portfolio Photography',
    shortDescription:
      'Controlled studio lighting, clean framing, and high-resolution portraiture produced in-house.',
    details:
      'Executed in our studio environment with controlled lighting setups, each photography session focuses on sharp focus, natural expression, and timeless visual restraint rather than heavy retouching.',
    deliverables: [
      'High-contrast studio lighting setups',
      'Headshots, three-quarter, and full-length editorial frames',
      'Tonal grading and high-resolution archival exports',
      'Studio wardrobe and frame pacing consultation',
    ],
    imageUrl: MEDIA_ASSETS.studioBts,
  },
  {
    id: 'modelling-career-enquiries',
    index: '04',
    title: 'Modelling Career Enquiries',
    shortDescription:
      'One-on-one consultations for newcomers exploring modelling portfolios, preparation, and studio sessions.',
    details:
      'Starting a modelling journey raises practical questions around portfolio requirements, studio preparation, and agency expectations. Our studio welcomes direct career enquiries with clear, transparent communication.',
    deliverables: [
      'Initial profile and readiness review',
      'Clear walkthrough of studio portfolio options',
      'Transparent scheduling and pricing guidance',
      'Guardian-inclusive consultation for applicants under 18',
    ],
    imageUrl: MEDIA_ASSETS.newFacesEditorial,
  },
];

/**
 * Optional service categories kept configurable and unpublished until
 * explicitly confirmed and enabled by ZSFilm Production in Website Settings.
 */
export const OPTIONAL_SERVICES: ServiceItem[] = [
  {
    id: 'commercial-shoots',
    index: '05',
    title: 'Commercial Shoots',
    shortDescription: 'Configurable studio production category for brand and catalogue photography.',
    details: 'Available once confirmed by ZSFilm Production management.',
    deliverables: ['Brand lookbooks', 'Studio product & apparel integration'],
    imageUrl: MEDIA_ASSETS.campaignPortrait,
    isOptional: true,
  },
  {
    id: 'fashion-campaigns',
    index: '06',
    title: 'Fashion Campaigns',
    shortDescription: 'Configurable editorial campaign production for designers and fashion labels.',
    details: 'Available once confirmed by ZSFilm Production management.',
    deliverables: ['Seasonal lookbook direction', 'Editorial campaign stills'],
    imageUrl: MEDIA_ASSETS.castingBanner,
    isOptional: true,
  },
  {
    id: 'acting-auditions',
    index: '07',
    title: 'Acting Auditions',
    shortDescription: 'Configurable audition photography and introduction reel support.',
    details: 'Available once confirmed by ZSFilm Production management.',
    deliverables: ['Character headshots', 'Introduction reel framing'],
    imageUrl: MEDIA_ASSETS.studioBts,
    isOptional: true,
  },
  {
    id: 'film-production',
    index: '08',
    title: 'Film Production',
    shortDescription: 'Configurable visual storytelling and motion production category.',
    details: 'Available once confirmed by ZSFilm Production management.',
    deliverables: ['Concept development', 'Motion studio production'],
    imageUrl: MEDIA_ASSETS.castingBanner,
    isOptional: true,
  },
];
