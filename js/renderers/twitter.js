import { el, truncate } from '../utils/dom.js';
import { renderMediaImage, renderNoImagePlaceholder } from './shared.js';

export function renderTwitter(meta) {
  const isSummary = meta.twitterCard === 'summary' || !meta.image;

  if (isSummary) {
    return el('div', { className: 'mock-x-summary' }, [
      el('div', { className: 'mock-x-summary-thumb' }, [
        meta.image
          ? renderMediaImage(meta.image, 'mock-x-summary-img', meta.title)
          : el('span', { className: 'mock-x-summary-fallback' }, meta.domain[0]?.toUpperCase() || 'L'),
      ]),
      el('div', { className: 'mock-x-summary-body' }, [
        el('div', { className: 'mock-x-domain' }, meta.domain),
        el('div', { className: 'mock-x-title' }, truncate(meta.title, 70)),
        meta.description
          ? el('div', { className: 'mock-x-desc' }, truncate(meta.description, 110))
          : null,
      ]),
    ]);
  }

  return el('div', { className: 'mock-x-large' }, [
    el('div', { className: 'mock-x-media' }, [
      renderMediaImage(meta.image, 'mock-x-img', meta.title, renderNoImagePlaceholder('Image failed')),
      el('span', { className: 'mock-x-badge' }, meta.domain),
    ]),
    el('div', { className: 'mock-x-caption' }, `From ${meta.domain}`),
  ]);
}
