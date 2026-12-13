import { el, truncate } from '../utils/dom.js';
import { renderMediaImage } from './shared.js';

export function renderDiscord(meta) {
  const accent = /^#[0-9a-f]{3,8}$/i.test(meta.themeColor) ? meta.themeColor : '#5865F2';

  return el('div', { className: 'mock-discord' }, [
    el('div', { className: 'mock-discord-msg' }, [
      el('div', { className: 'mock-discord-url' }, meta.url),
      el(
        'div',
        {
          className: 'mock-discord-embed',
          style: { borderLeftColor: accent },
        },
        [
          meta.siteName ? el('div', { className: 'mock-discord-site' }, meta.siteName) : null,
          el(
            'a',
            {
              className: 'mock-discord-title',
              href: meta.url,
              target: '_blank',
              rel: 'noopener noreferrer',
            },
            truncate(meta.title, 256)
          ),
          meta.description
            ? el('div', { className: 'mock-discord-desc' }, truncate(meta.description, 350))
            : null,
          meta.image
            ? renderMediaImage(meta.image, 'mock-discord-img', meta.title)
            : null,
        ]
      ),
    ]),
  ]);
}
