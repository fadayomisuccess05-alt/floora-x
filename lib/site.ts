/**
 * Single source of truth for the public site URL.
 *
 * The official production domain is https://www.floora-x.com.
 * NEXT_PUBLIC_APP_URL may be overridden per environment, but production
 * must always resolve to the official domain — never the Vercel
 * deployment domain (floora-x.vercel.app).
 */
export const OFFICIAL_SITE_URL = "https://www.floora-x.com";

const raw =
  process.env.NEXT_PUBLIC_APP_URL?.trim() || OFFICIAL_SITE_URL;

export const SITE_URL = raw.replace(/\/+$/, "");

export function absoluteUrl(pathname: string): string {
  return `${SITE_URL}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;
}
