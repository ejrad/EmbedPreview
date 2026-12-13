import { el, truncate } from '../utils/dom.js';
import { renderFavicon, renderMediaImage, renderNoImagePlaceholder } from './shared.js';

export function renderFacebook(meta) {
  return el('div', { className: 'mock-fb' }, [
    el('div', { className: 'mock-fb-media' }, [
      meta.image
        ? renderMediaImage(meta.image, 'mock-fb-img', meta.title, renderNoImagePlaceholder())
        : renderNoImagePlaceholder(),
    ]),
    el('div', { className: 'mock-fb-footer' }, [
      el('div', { className: 'mock-fb-domain' }, meta.domain.toUpperCase()),
      el('div', { className: 'mock-fb-title' }, truncate(meta.title, 95)),
      meta.description
        ? el('div', { className: 'mock-fb-desc' }, truncate(meta.description, 110))
        : null,
    ]),
  ]);
}

export function renderLinkedIn(meta) {
  return el('div', { className: 'mock-li' }, [
    el('div', { className: 'mock-li-media' }, [
      meta.image
        ? renderMediaImage(meta.image, 'mock-li-img', meta.title, renderNoImagePlaceholder())
        : renderNoImagePlaceholder(),
    ]),
    el('div', { className: 'mock-li-footer' }, [
      el('div', { className: 'mock-li-title' }, truncate(meta.title, 95)),
      el('div', { className: 'mock-li-domain' }, meta.domain),
    ]),
  ]);
}

export function renderGoogle(meta) {
  let pathStr = meta.domain;
  try {
    const u = new URL(meta.url);
    const segments = u.pathname.split('/').filter(Boolean).slice(0, 3);
    if (segments.length) {
      pathStr = `${meta.domain} › ${segments.join(' › ')}`;
    }
  } catch {
    // ignore
  }

  return el('div', { className: 'mock-google' }, [
    el('div', { className: 'mock-google-header' }, [
      el('div', { className: 'mock-google-icon-wrap' }, [
        renderFavicon(meta.favicon, 'mock-google-icon'),
      ]),
      el('div', { className: 'mock-google-site-info' }, [
        el('div', { className: 'mock-google-site' }, meta.siteName || meta.domain),
        el('div', { className: 'mock-google-crumb' }, truncate(pathStr, 60)),
      ]),
    ]),
    el(
      'a',
      {
        className: 'mock-google-title',
        href: meta.url,
        target: '_blank',
        rel: 'noopener noreferrer',
      },
      truncate(meta.title, 60)
    ),
    el(
      'div',
      { className: 'mock-google-desc' },
      meta.description
        ? truncate(meta.description, 158)
        : 'No meta description provided. Search engines will extract a snippet from the page body.'
    ),
  ]);
}

export function renderBrowserTab(meta) {
  return el('div', { className: 'mock-browser' }, [
    el('div', { className: 'mock-browser-strip' }, [
      el('div', { className: 'mock-browser-dots' }, [
        el('span', { className: 'dot-red' }),
        el('span', { className: 'dot-yellow' }),
        el('span', { className: 'dot-green' }),
      ]),
      el('div', { className: 'mock-browser-tab' }, [
        renderFavicon(meta.favicon, 'mock-browser-favicon'),
        el('span', { className: 'mock-browser-tab-title' }, truncate(meta.title, 34)),
        el('span', { className: 'mock-browser-close', 'aria-hidden': 'true' }, '×'),
      ]),
    ]),
    el('div', { className: 'mock-browser-omnibox' }, [
      el('span', { className: 'mock-browser-lock', 'aria-hidden': 'true' }, '🔒'),
      el('span', { className: 'mock-browser-url' }, truncate(meta.url, 64)),
    ]),
  ]);
}
