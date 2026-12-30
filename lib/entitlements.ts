import "server-only";
import { isEnabled } from "@/lib/flags";

export type Limits = {
  maxActiveListings: number;
  maxPhotosPerListing: number;
  maxVideosPerListing: number;
};

const UNLIMITED: Limits = {
  maxActiveListings: Infinity,
  maxPhotosPerListing: Infinity,
  maxVideosPerListing: Infinity,
};
const FREE_PLAN: Limits = { maxActiveListings: 1, maxPhotosPerListing: 3, maxVideosPerListing: 0 };

export async function getLimits(_userId: string): Promise<Limits> {
  if (!(await isEnabled("premium_enabled"))) return UNLIMITED;
  // Subscriptions arrive in a later stage. Until then everyone is on the free plan.
  return FREE_PLAN;
}


// Shows only the first N photos when the owner's plan has a photo limit
export function visiblePhotos<T extends { kind?: string }>(items: T[], photoLimit: number, videoLimit: number): T[] {
  if (!Number.isFinite(photoLimit) && !Number.isFinite(videoLimit)) return items;

  const photos = items.filter(item => item.kind === "IMAGE");
  const videos = items.filter(item => item.kind === "VIDEO");

  const limitedPhotos = Number.isFinite(photoLimit) ? photos.slice(0, photoLimit) : photos;
  const limitedVideos = Number.isFinite(videoLimit) ? videos.slice(0, videoLimit) : videos;

  // Maintain original sort order by merging back
  const limitedSet = new Set([...limitedPhotos, ...limitedVideos].map(item => (item as any).id));
  return items.filter(item => limitedSet.has((item as any).id));
}