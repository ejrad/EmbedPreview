import { parseHtmlMetadata } from '../core/metaParser.js';
import { getState, setState } from '../core/state.js';
import { el } from '../utils/dom.js';

function createField(label, value, onInput, { type = 'text', multiline = false, placeholder = '' } = {}) {
  const id = `field-${label.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;
  const input = multiline
    ? el('textarea', {
        id,
        className: 'inspector-input inspector-textarea',
        rows: 3,
        placeholder,
        onInput: (e) => onInput(e.target.value),
      })
    : el('input', {
        id,
        type,
        className: 'inspector-input',
        value: value || '',
        placeholder,
        onInput: (e) => onInput(e.target.value),
      });

  if (multiline) input.value = value || '';

  return el('div', { className: 'inspector-field' }, [
    el('label', { className: 'inspector-label', for: id }, label),
    input,
  ]);
}

function buildMetaHtmlSnippet(meta) {
  const esc = (s) => String(s || '').replace(/"/g, '&quot;');
  return [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:url" content="${esc(meta.url)}">`,
    `<meta property="og:site_name" content="${esc(meta.siteName)}">`,
    `<meta property="og:title" content="${esc(meta.title)}">`,
    `<meta property="og:description" content="${esc(meta.description)}">`,
    meta.image ? `<meta property="og:image" content="${esc(meta.image)}">` : '',
    `<meta name="twitter:card" content="${esc(meta.twitterCard)}">`,
    `<meta name="theme-color" content="${esc(meta.themeColor)}">`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function renderMetaEditor(container, onClose) {
  const { meta } = getState();
  container.innerHTML = '';

  const updateMeta = (patch) => {
    const current = getState().meta;
    setState({
      meta: { ...current, ...patch },
      sourceProvider: 'Edited manually',
    });
  };

  let pastedHtml = '';

  const cardSelect = el(
    'select',
    {
      id: 'field-twitter-card',
      className: 'inspector-input',
      onChange: (e) => updateMeta({ twitterCard: e.target.value }),
    },
    [
      el('option', { value: 'summary_large_image', selected: meta.twitterCard !== 'summary' }, 'summary_large_image'),
      el('option', { value: 'summary', selected: meta.twitterCard === 'summary' }, 'summary'),
    ]
  );

  const copyBtn = el(
    'button',
    {
      type: 'button',
      className: 'btn-secondary',
      onClick: async () => {
        try {
          await navigator.clipboard.writeText(buildMetaHtmlSnippet(getState().meta));
          copyBtn.textContent = 'Copied tags';
          setTimeout(() => (copyBtn.textContent = 'Copy <meta> HTML'), 1600);
        } catch {
          copyBtn.textContent = 'Copy failed';
        }
      },
    },
    'Copy <meta> HTML'
  );

  const imageDimEl = el('span', { className: 'health-value' }, meta.image ? 'Checking…' : 'Missing');
  if (meta.image) {
    const probe = new Image();
    probe.referrerPolicy = 'no-referrer';
    probe.onload = () => {
      imageDimEl.textContent = `${probe.naturalWidth}×${probe.naturalHeight}`;
      imageDimEl.classList.add(probe.naturalWidth >= 1200 ? 'is-ok' : 'is-warn');
    };
    probe.onerror = () => {
      imageDimEl.textContent = 'Blocked / 404';
      imageDimEl.classList.add('is-warn');
    };
    probe.src = meta.image;
  } else {
    imageDimEl.classList.add('is-warn');
  }

  const titleLen = (meta.title || '').length;
  const descLen = (meta.description || '').length;

  const healthStrip = el('div', { className: 'health-grid' }, [
    el('div', { className: 'health-item' }, [
      el('span', { className: 'health-label' }, 'Title'),
      el('span', { className: `health-value ${titleLen > 0 && titleLen <= 60 ? 'is-ok' : 'is-warn'}` }, `${titleLen} chars`),
    ]),
    el('div', { className: 'health-item' }, [
      el('span', { className: 'health-label' }, 'Desc'),
      el('span', { className: `health-value ${descLen > 0 && descLen <= 160 ? 'is-ok' : 'is-warn'}` }, `${descLen} chars`),
    ]),
    el('div', { className: 'health-item' }, [
      el('span', { className: 'health-label' }, 'og:image'),
      imageDimEl,
    ]),
  ]);

  const panel = el('div', { className: 'inspector-panel' }, [
    el('div', { className: 'inspector-header' }, [
      el('div', {}, [
        el('h2', { className: 'inspector-title' }, 'Metadata Inspector'),
        el('p', { className: 'inspector-sub' }, 'Edit any tag live or paste raw <head> HTML.'),
      ]),
      el(
        'button',
        {
          type: 'button',
          className: 'btn-icon',
          'aria-label': 'Close inspector',
          onClick: onClose,
        },
        '✕'
      ),
    ]),

    healthStrip,

    el('div', { className: 'inspector-section' }, [
      createField('Title', meta.title, (v) => updateMeta({ title: v }), { placeholder: 'Page title' }),
      createField('Description', meta.description, (v) => updateMeta({ description: v }), {
        multiline: true,
        placeholder: 'Meta description',
      }),
      createField('Image URL (og:image)', meta.image, (v) => updateMeta({ image: v }), {
        placeholder: 'https://example.com/og.png',
      }),
      el('div', { className: 'inspector-row-2' }, [
        createField('Site Name', meta.siteName, (v) => updateMeta({ siteName: v })),
        createField('Theme Color', meta.themeColor, (v) => updateMeta({ themeColor: v }), {
          placeholder: '#5865F2',
        }),
      ]),
      el('div', { className: 'inspector-field' }, [
        el('label', { className: 'inspector-label', for: 'field-twitter-card' }, 'Twitter Card'),
        cardSelect,
      ]),
      el('div', { className: 'inspector-actions' }, [copyBtn]),
    ]),

    el('div', { className: 'inspector-section' }, [
      el('label', { className: 'inspector-label', for: 'paste-head-html' }, 'Paste <head> HTML (offline / bot-blocked fallback)'),
      el('textarea', {
        id: 'paste-head-html',
        className: 'inspector-input inspector-textarea mono',
        rows: 4,
        placeholder: '<meta property="og:title" content="..." />',
        onInput: (e) => {
          pastedHtml = e.target.value;
        },
      }),
      el(
        'button',
        {
          type: 'button',
          className: 'btn-secondary',
          onClick: () => {
            if (!pastedHtml.trim()) return;
            const parsed = parseHtmlMetadata(pastedHtml, getState().meta.url);
            setState({
              meta: parsed,
              status: 'ready',
              statusMessage: 'Parsed metadata from pasted HTML.',
              sourceProvider: 'Pasted HTML',
            });
            renderMetaEditor(container, onClose);
          },
        },
        'Parse pasted HTML'
      ),
    ]),

    meta.rawTags?.length
      ? el('div', { className: 'inspector-section' }, [
          el('div', { className: 'inspector-label' }, `Extracted Tags (${meta.rawTags.length})`),
          el(
            'div',
            { className: 'tag-list' },
            meta.rawTags.slice(0, 24).map((t) =>
              el('div', { className: 'tag-row' }, [
                el('span', { className: 'tag-key' }, t.key),
                el('span', { className: 'tag-val' }, t.value),
              ])
            )
          ),
        ])
      : null,
  ]);

  container.appendChild(panel);
}
