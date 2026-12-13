import { el, truncate } from '../utils/dom.js';
import { renderFavicon, renderMediaImage } from './shared.js';

export function renderSlack(meta) {
  return el('div', { className: 'mock-slack' }, [
    el('div', { className: 'mock-slack-url' }, meta.url),
    el('div', { className: 'mock-slack-card' }, [
      el('div', { className: 'mock-slack-bar' }),
      el('div', { className: 'mock-slack-body' }, [
        el('div', { className: 'mock-slack-site-row' }, [
          renderFavicon(meta.favicon, 'mock-slack-favicon'),
          el('span', { className: 'mock-slack-site' }, meta.siteName || meta.domain),
        ]),
        el(
          'a',
          {
            className: 'mock-slack-title',
            href: meta.url,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          truncate(meta.title, 150)
        ),
        meta.description
          ? el('div', { className: 'mock-slack-desc' }, truncate(meta.description, 220))
          : null,
        meta.image ? renderMediaImage(meta.image, 'mock-slack-img', meta.title) : null,
      ]),
    ]),
  ]);
}
