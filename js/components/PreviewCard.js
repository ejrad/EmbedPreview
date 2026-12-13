import { el } from '../utils/dom.js';

function getPlatformWarnings(platformId, meta) {
  const warnings = [];
  if (!meta.image && ['discord', 'imessage', 'twitter', 'linkedin', 'facebook', 'instagram'].includes(platformId)) {
    warnings.push('No og:image');
  }
  if (platformId === 'google' && meta.title.length > 60) {
    warnings.push(`${meta.title.length}/60 title chars`);
  }
  if (platformId === 'google' && !meta.description) {
    warnings.push('No description');
  }
  return warnings;
}

/**
 * Reusable wrapper card for any platform preview renderer.
 */
export function createPreviewCard(platform, meta) {
  const warnings = getPlatformWarnings(platform.id, meta);

  const card = el('article', { className: 'preview-card', dataset: { platform: platform.id } }, [
    el('header', { className: 'preview-card-head' }, [
      el('div', { className: 'preview-card-title-group' }, [
        el('h2', { className: 'preview-card-name' }, platform.name),
        el('span', { className: 'preview-card-note' }, platform.note),
      ]),
      warnings.length
        ? el(
            'div',
            { className: 'preview-card-warnings' },
            warnings.map((w) => el('span', { className: 'warning-pill' }, w))
          )
        : null,
    ]),
    el('div', { className: `preview-stage platform-${platform.id}` }, [
      platform.render(meta),
    ]),
  ]);

  card.addEventListener('pointermove', (e) => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    card.style.setProperty('--my', `${e.clientY - rect.top}px`);
  });

  return card;
}
