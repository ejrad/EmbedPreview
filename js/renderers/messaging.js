import { el, truncate } from '../utils/dom.js';
import { renderFavicon, renderMediaImage } from './shared.js';

export function renderIMessage(meta) {
  return el('div', { className: 'mock-imessage' }, [
    el('div', { className: 'mock-imessage-card' }, [
      meta.image
        ? el('div', { className: 'mock-imessage-media' }, [
            renderMediaImage(meta.image, 'mock-imessage-img', meta.title),
          ])
        : null,
      el('div', { className: 'mock-imessage-footer' }, [
        el('div', { className: 'mock-imessage-text' }, [
          el('div', { className: 'mock-imessage-title' }, truncate(meta.title, 85)),
          el('div', { className: 'mock-imessage-domain' }, meta.domain),
        ]),
        !meta.image ? renderFavicon(meta.favicon, 'mock-imessage-icon') : null,
      ]),
    ]),
    el('div', { className: 'mock-imessage-delivered' }, 'Delivered'),
  ]);
}

export function renderWhatsApp(meta) {
  return el('div', { className: 'mock-wa' }, [
    el('div', { className: 'mock-wa-bubble' }, [
      el('div', { className: 'mock-wa-preview' }, [
        meta.image
          ? el('div', { className: 'mock-wa-media' }, [
              renderMediaImage(meta.image, 'mock-wa-img', meta.title),
            ])
          : null,
        el('div', { className: 'mock-wa-meta' }, [
          el('div', { className: 'mock-wa-title' }, truncate(meta.title, 80)),
          meta.description
            ? el('div', { className: 'mock-wa-desc' }, truncate(meta.description, 100))
            : null,
          el('div', { className: 'mock-wa-domain' }, meta.domain),
        ]),
      ]),
      el('div', { className: 'mock-wa-link-row' }, [
        el('span', { className: 'mock-wa-url' }, truncate(meta.url, 56)),
        el('span', { className: 'mock-wa-time' }, '8:02 PM ✓✓'),
      ]),
    ]),
  ]);
}

export function renderInstagram(meta) {
  return el('div', { className: 'mock-ig' }, [
    el('div', { className: 'mock-ig-bubble' }, [
      meta.image
        ? el('div', { className: 'mock-ig-media' }, [
            renderMediaImage(meta.image, 'mock-ig-img', meta.title),
          ])
        : null,
      el('div', { className: 'mock-ig-body' }, [
        el('div', { className: 'mock-ig-title' }, truncate(meta.title, 70)),
        el('div', { className: 'mock-ig-domain' }, meta.domain),
      ]),
    ]),
  ]);
}
