import type { PortfolioItem } from '../types';
import { MEDIA_ASSETS } from './siteSettings';

/**
 * Demonstration portfolio showcase entries clearly distinguished from verified studio work.
 * Manage, reorder, or replace via /admin -> Portfolio Management.
 */
export const DEMO_PORTFOLIO: PortfolioItem[] = [
  {
    id: 'demo-port-01',
    title: 'Tailored Silhouette Study',
    category: 'Fashion',
    imageUrl: MEDIA_ASSETS.heroModel,
    caption: 'Demonstration full-length monochrome studio study highlighting structured tailoring.',
    credits: 'Demonstration Visual · ZSFilm Studio Direction',
    orderIndex: 1,
    isPublished: true,
    isDemo: true,
  },
  {
    id: 'demo-port-02',
    title: 'Sculptural Light Portrait',
    category: 'Portraits',
    imageUrl: MEDIA_ASSETS.campaignPortrait,
    caption: 'Demonstration close-up black-and-white portrait with directional studio key light.',
    credits: 'Demonstration Visual · Portrait Series',
    orderIndex: 2,
    isPublished: true,
    isDemo: true,
  },
  {
    id: 'demo-port-03',
    title: 'Studio Production Floor',
    category: 'Behind the Scenes',
    imageUrl: MEDIA_ASSETS.studioBts,
    caption: 'Demonstration behind-the-scenes lighting and parabolic softbox studio setup.',
    credits: 'Demonstration Visual · Behind the Scenes',
    orderIndex: 3,
    isPublished: true,
    isDemo: true,
  },
  {
    id: 'demo-port-04',
    title: 'Menswear Overcoat Frame',
    category: 'Editorial',
    imageUrl: MEDIA_ASSETS.menEditorial,
    caption: 'Demonstration high-contrast monochrome menswear editorial portfolio frame.',
    credits: 'Demonstration Visual · Menswear Study',
    orderIndex: 4,
    isPublished: true,
    isDemo: true,
  },
  {
    id: 'demo-port-05',
    title: 'New Faces Daylight Frame',
    category: 'Studio',
    imageUrl: MEDIA_ASSETS.newFacesEditorial,
    caption: 'Demonstration scouting book photograph utilizing soft architectural window light.',
    credits: 'Demonstration Visual · New Faces',
    orderIndex: 5,
    isPublished: true,
    isDemo: true,
  },
  {
    id: 'demo-port-06',
    title: 'Runway Shadow Sequence',
    category: 'Editorial',
    imageUrl: MEDIA_ASSETS.castingBanner,
    caption: 'Demonstration wide-format monochrome runway composition with overhead beams.',
    credits: 'Demonstration Visual · Campaign Study',
    orderIndex: 6,
    isPublished: true,
    isDemo: true,
  },
];
