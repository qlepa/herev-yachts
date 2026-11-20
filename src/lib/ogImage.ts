import { getImage } from 'astro:assets';

/**
 * 1200×630 JPEG crop of a page's hero for og:image / twitter:image, as an
 * absolute URL. Pages without one fall back to the CMS share image, then
 * `public/og.jpg` (Layout).
 */
export async function ogImageUrl(src: ImageMetadata | null | undefined, site: URL | undefined): Promise<string | undefined> {
  if (!src) return undefined;
  const img = await getImage({ src, width: 1200, height: 630, fit: 'cover', format: 'jpg', quality: 80 });
  return new URL(img.src, site ?? 'https://herev.com').href;
}
