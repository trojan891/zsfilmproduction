import type { ReviewSummary } from '../types';

/**
 * Accurate paraphrased summaries from the supplied business listing feedback.
 * Explicitly labelled as summaries from the supplied listing rather than verified
 * first-party testimonials.
 */
export const LISTING_REVIEW_SUMMARIES: ReviewSummary[] = [
  {
    id: 'rev-priya-2025',
    author: 'Priya Chanda',
    date: 'March 2025',
    summary:
      'Appreciated the friendly, helpful representative and positive communication throughout the interaction.',
    rating: 5,
  },
  {
    id: 'rev-anwesha-2025',
    author: 'Anwesha Chanda',
    date: 'March 2025',
    summary:
      'Highlighted the team’s professionalism and responsiveness to creative ideas.',
    rating: 5,
  },
  {
    id: 'rev-rizvee-2023',
    author: 'Rizvee Khan',
    date: 'October 2023',
    summary:
      'Appreciated the courteous staff, responsiveness, and reasonable pricing.',
    rating: 5,
  },
];
