import { getDomain, getFaviconFallback, safeUrl } from '../utils/dom.js';

/**
 * Normalize an arbitrary user-entered URL string.
 */
export function normalizeUrl(input) {
  const trimmed = (input || '').trim();
  if (!trimmed) return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withProtocol);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return '';
    return url.href;
  } catch {
    return '';
  }
}

/**
 * Resolve relative asset URLs against a base page URL.
 */
export function resolveAssetUrl(assetUrl, baseUrl) {
  if (!assetUrl) return '';
  const trimmed = assetUrl.trim();
  if (trimmed.startsWith('data:')) return trimmed;
  try {
    return safeUrl(new URL(trimmed, baseUrl).href);
  } catch {
    return safeUrl(trimmed);
  }
}

/**
 * Parse raw HTML string into normalized OpenGraph / Twitter / standard metadata.
 */
export function parseHtmlMetadata(html, baseUrl) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const rawTags = [];

  const getMeta = (attrName, attrValue) => {
    const el = doc.querySelector(`meta[${attrName}="${attrValue}" i]`);
    return el?.getAttribute('content')?.trim() || '';
  };

  doc.querySelectorAll('meta').forEach((m) => {
    const key = m.getAttribute('property') || m.getAttribute('name') || m.getAttribute('http-equiv');
    const content = m.getAttribute('content');
    if (key && content) {
      rawTags.push({ key: key.trim(), value: content.trim() });
    }
  });

  const ogTitle = getMeta('property', 'og:title');
  const twitterTitle = getMeta('name', 'twitter:title') || getMeta('property', 'twitter:title');
  const docTitle = doc.querySelector('title')?.textContent?.trim() || '';

  const ogDesc = getMeta('property', 'og:description');
  const twitterDesc = getMeta('name', 'twitter:description') || getMeta('property', 'twitter:description');
  const metaDesc = getMeta('name', 'description');

  const ogImage =
    getMeta('property', 'og:image:secure_url') ||
    getMeta('property', 'og:image:url') ||
    getMeta('property', 'og:image');
  const twitterImage =
    getMeta('name', 'twitter:image:src') ||
    getMeta('name', 'twitter:image') ||
    getMeta('property', 'twitter:image');

  const canonical = doc.querySelector('link[rel="canonical" i]')?.getAttribute('href') || '';
  const ogUrl = getMeta('property', 'og:url');
  const finalUrl = resolveAssetUrl(ogUrl || canonical, baseUrl) || baseUrl;

  const iconEl =
    doc.querySelector('link[rel="apple-touch-icon" i]') ||
    doc.querySelector('link[rel="icon" i]') ||
    doc.querySelector('link[rel="shortcut icon" i]');
  const iconHref = iconEl?.getAttribute('href') || '';

  const themeColor = getMeta('name', 'theme-color') || '#5865F2';
  const siteName = getMeta('property', 'og:site_name') || getDomain(finalUrl);
  const twitterCard =
    getMeta('name', 'twitter:card') ||
    getMeta('property', 'twitter:card') ||
    (ogImage || twitterImage ? 'summary_large_image' : 'summary');

  return {
    url: finalUrl,
    domain: getDomain(finalUrl),
    title: ogTitle || twitterTitle || docTitle || getDomain(finalUrl),
    description: ogDesc || twitterDesc || metaDesc || '',
    image: resolveAssetUrl(ogImage || twitterImage, finalUrl),
    favicon: resolveAssetUrl(iconHref, finalUrl) || getFaviconFallback(finalUrl),
    siteName,
    themeColor,
    twitterCard,
    author: getMeta('name', 'author') || getMeta('property', 'article:author') || '',
    rawTags,
  };
}

/**
 * Create a clean metadata object from partial fields (used by presets & API responses).
 */
export function createMetadata(partial = {}) {
  const url = normalizeUrl(partial.url) || 'https://example.com';
  const domain = partial.domain || getDomain(url);
  return {
    url,
    domain,
    title: partial.title || domain,
    description: partial.description || '',
    image: safeUrl(partial.image) || '',
    favicon: safeUrl(partial.favicon) || getFaviconFallback(url),
    siteName: partial.siteName || domain,
    themeColor: partial.themeColor || '#5865F2',
    twitterCard: partial.twitterCard || (partial.image ? 'summary_large_image' : 'summary'),
    author: partial.author || '',
    rawTags: Array.isArray(partial.rawTags) ? partial.rawTags : [],
  };
}
