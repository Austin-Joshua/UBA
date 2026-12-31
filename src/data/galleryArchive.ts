export type GalleryCategory =
  | 'Community Engagement'
  | 'Rural Development'
  | 'Educational Initiatives'
  | 'Environmental Activities'
  | 'Institutional Activities';

export interface GalleryArchiveEntry {
  id: string;
  image: string;
  alt: string;
  title: string;
  description: string;
  category: GalleryCategory;
  /** Verified date only — omit if unconfirmed */
  date?: string;
  /** Verified location only — omit if unconfirmed */
  location?: string;
  /** Optional photographer or institutional source attribution */
  attribution?: string;
  featured?: boolean;
}

/**
 * Proposed organisational categories for future verified documentation.
 * These are structural labels only — not evidence that specific activities occurred.
 */
export const PLANNED_GALLERY_CATEGORIES: readonly GalleryCategory[] = [
  'Community Engagement',
  'Rural Development',
  'Educational Initiatives',
  'Environmental Activities',
  'Institutional Activities',
] as const;

/**
 * Verified authentic UBA activity photographs only.
 * Intentionally empty until approved, genuine photographs are supplied.
 * Never populate with AI illustrations, stock photos, or fabricated captions.
 */
export const VERIFIED_GALLERY_ITEMS: GalleryArchiveEntry[] = [];
