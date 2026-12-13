import { createMetadata, normalizeUrl, parseHtmlMetadata } from '../core/metaParser.js';
import { getDomain } from '../utils/dom.js';

const TIMEOUT_MS = 7000;

async function fetchWithTimeout(url, signal) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const onParentAbort = () => controller.abort();
  signal?.addEventListener('abort', onParentAbort, { once: true });

  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener('abort', onParentAbort);
  }
}

async function fetchViaCorsProxy(proxyUrl, targetUrl, signal) {
  const res = await fetchWithTimeout(proxyUrl(targetUrl), signal);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  if (!html || html.length < 40) throw new Error('Empty HTML response');
  const meta = parseHtmlMetadata(html, targetUrl);
  if (!meta.title && !meta.description && !meta.image) {
    throw new Error('No metadata tags found in HTML');
  }
  return meta;
}

async function fetchViaMicrolink(targetUrl, signal) {
  const endpoint = `https://api.microlink.io/?url=${encodeURIComponent(targetUrl)}`;
  const res = await fetchWithTimeout(endpoint, signal);
  if (!res.ok) throw new Error(`Microlink HTTP ${res.status}`);
  const json = await res.json();
  if (json.status !== 'success' || !json.data) {
    throw new Error(json.message || 'Microlink failed');
  }
  const d = json.data;
  return createMetadata({
    url: d.url || targetUrl,
    domain: getDomain(d.url || targetUrl),
    title: d.title || '',
    description: d.description || '',
    image: d.image?.url || '',
    favicon: d.logo?.url || '',
    siteName: d.publisher || getDomain(targetUrl),
    author: d.author || '',
    rawTags: [
      d.title ? { key: 'og:title', value: d.title } : null,
      d.description ? { key: 'og:description', value: d.description } : null,
      d.image?.url ? { key: 'og:image', value: d.image.url } : null,
      d.publisher ? { key: 'og:site_name', value: d.publisher } : null,
    ].filter(Boolean),
  });
}

const PROVIDERS = [
  {
    name: 'AllOrigins HTML',
    run: (url, signal) =>
      fetchViaCorsProxy((u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`, url, signal),
  },
  {
    name: 'Microlink API',
    run: fetchViaMicrolink,
  },
  {
    name: 'CorsProxy HTML',
    run: (url, signal) =>
      fetchViaCorsProxy((u) => `https://corsproxy.io/?url=${encodeURIComponent(u)}`, url, signal),
  },
];

/**
 * Fetch link metadata using free public providers with automatic fallback.
 * Returns { meta, provider } or throws an Error with details.
 */
export async function fetchLinkMetadata(rawUrl, signal) {
  const url = normalizeUrl(rawUrl);
  if (!url) {
    throw new Error('Please enter a valid http:// or https:// URL.');
  }

  const errors = [];
  for (const provider of PROVIDERS) {
    if (signal?.aborted) throw new DOMException('Aborted', 'AbortError');
    try {
      const meta = await provider.run(url, signal);
      return { meta, provider: provider.name };
    } catch (err) {
      if (err.name === 'AbortError' && signal?.aborted) throw err;
      errors.push(`${provider.name}: ${err.message}`);
    }
  }

  throw new Error(
    `Could not fetch metadata automatically (${errors.join('; ')}). Some sites block scrapers — you can still edit fields or paste <head> HTML in the Inspector.`
  );
}
