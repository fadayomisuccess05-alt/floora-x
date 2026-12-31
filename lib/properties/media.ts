// Property photos live in a public bucket, so their address can be built directly.
export function publicMediaUrl(key: string) {
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/property-media/${key}`;
}
// Address of the picture to show for a listing's cover item.
// A video cannot be shown inside <img>, so use its thumbnail; null if it has none.
export function mediaCoverUrl(
  m?: { kind: string; storageKey: string; thumbnail?: string | null } | null
): string | null {
  if (!m) return null;
  if (m.kind === "VIDEO") return m.thumbnail ? publicMediaUrl(m.thumbnail) : null;
  return publicMediaUrl(m.storageKey);
}
