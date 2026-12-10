import type { ModelProfile } from '../types';
import { MEDIA_ASSETS } from './siteSettings';

/**
 * Clearly labelled demonstration talent profiles.
 * Replace or unpublish these via /admin once verified, consent-approved
 * ZSFilm Production model profiles and photographs are supplied.
 */
export const DEMO_MODELS: ModelProfile[] = [
  {
    id: 'demo-model-01',
    name: 'Editorial Study 01',
    slug: 'editorial-study-01',
    category: 'Women',
    categories: ['Women', 'Editorial', 'Fashion'],
    bio: 'Demonstration profile illustrating ZSFilm Production editorial portfolio presentation. Actual agency model biographies and verified photography are published only with documented consent.',
    experience: 'Demonstration Profile',
    height: '5\'9" (Sample)',
    location: 'Kolkata',
    coverImage: MEDIA_ASSETS.campaignPortrait,
    gallery: [MEDIA_ASSETS.campaignPortrait, MEDIA_ASSETS.heroModel, MEDIA_ASSETS.castingBanner],
    isPublished: true,
    isDemo: true,
    consentConfirmed: true,
  },
  {
    id: 'demo-model-02',
    name: 'Editorial Study 02',
    slug: 'editorial-study-02',
    category: 'Men',
    categories: ['Men', 'Tailoring', 'Studio'],
    bio: 'Demonstration male portfolio card showcasing monochrome portrait lighting and structured editorial framing produced for studio portfolio previews.',
    experience: 'Demonstration Profile',
    height: '6\'1" (Sample)',
    location: 'Kolkata',
    coverImage: MEDIA_ASSETS.menEditorial,
    gallery: [MEDIA_ASSETS.menEditorial, MEDIA_ASSETS.studioBts],
    isPublished: true,
    isDemo: true,
    consentConfirmed: true,
  },
  {
    id: 'demo-model-03',
    name: 'Editorial Study 03',
    slug: 'editorial-study-03',
    category: 'New Faces',
    categories: ['New Faces', 'Editorial', 'Runway'],
    bio: 'Demonstration emerging-talent profile illustrating clean natural-light scouting aesthetics for New Faces portfolio development.',
    experience: 'Demonstration Profile',
    height: '5\'11" (Sample)',
    location: 'Kolkata',
    coverImage: MEDIA_ASSETS.newFacesEditorial,
    gallery: [MEDIA_ASSETS.newFacesEditorial, MEDIA_ASSETS.studioBts],
    isPublished: true,
    isDemo: true,
    consentConfirmed: true,
  },
  {
    id: 'demo-model-04',
    name: 'Editorial Study 04',
    slug: 'editorial-study-04',
    category: 'Women',
    categories: ['Women', 'Runway', 'Studio'],
    bio: 'Demonstration full-length tailoring study showcasing crisp silhouette framing and monochrome editorial styling.',
    experience: 'Demonstration Profile',
    height: '5\'10" (Sample)',
    location: 'Kolkata',
    coverImage: MEDIA_ASSETS.heroModel,
    gallery: [MEDIA_ASSETS.heroModel, MEDIA_ASSETS.campaignPortrait],
    isPublished: true,
    isDemo: true,
    consentConfirmed: true,
  },
];
