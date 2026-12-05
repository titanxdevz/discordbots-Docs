import { createGetUrl } from 'fumadocs-core/source';

export const appName = 'DiscordBots.in Docs';
export const docsRoute = '/docs';
export const docsImageRoute = '/og/docs';

/**
 * Canonical origin of the deployed documentation site.
 *
 * Set NEXT_PUBLIC_SITE_URL in production (for example,
 * https://docs.discordbots.in). The fallback keeps local builds deterministic.
 */
export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://docs.discordbots.in';

const getImageUrl = createGetUrl(docsImageRoute);

export function getPageImageUrl(page: { slugs: string[]; locale?: string }) {
  const segments = [...page.slugs, 'image.png'];

  return { segments, url: getImageUrl(segments, page.locale) };
}
