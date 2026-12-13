import { el } from '../utils/dom.js';

/**
 * Renders a safe image element that hides or shows a clean fallback if loading fails.
 */
export function renderMediaImage(src, className, alt = '', fallbackEl = null) {
  if (!src) return fallbackEl;

  const img = el('img', {
    className,
    src,
    alt,
    loading: 'lazy',
    referrerpolicy: 'no-referrer',
    onError: (e) => {
      if (fallbackEl) {
        e.target.replaceWith(fallbackEl);
      } else {
        e.target.remove();
      }
    },
  });
  return img;
}

export function renderFavicon(src, className = 'w-4 h-4 rounded-sm object-cover shrink-0') {
  if (!src) return null;
  return el('img', {
    className,
    src,
    alt: '',
    loading: 'lazy',
    referrerpolicy: 'no-referrer',
    onError: (e) => e.target.remove(),
  });
}

export function renderNoImagePlaceholder(label = 'No og:image') {
  return el('div', { className: 'preview-no-image' }, [
    el('span', {}, label),
  ]);
}
