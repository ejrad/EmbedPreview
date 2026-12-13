import { getState, setState, subscribe } from './core/state.js';
import { normalizeUrl } from './core/metaParser.js';
import { fetchLinkMetadata } from './services/metadataFetcher.js';
import { PLATFORMS } from './renderers/index.js';
import { createPreviewCard } from './components/PreviewCard.js';
import { renderMetaEditor } from './components/MetaEditor.js';
import { el } from './utils/dom.js';

let activeController = null;

const urlForm = document.getElementById('url-form');
const urlInput = document.getElementById('url-input');
const clearUrlBtn = document.getElementById('clear-url-btn');
const submitBtn = document.getElementById('submit-btn');
const shareBtn = document.getElementById('share-link-btn');
const statusBar = document.getElementById('status-bar');
const filterWrap = document.getElementById('category-filters');
const gridEl = document.getElementById('preview-grid');
const inspectorBtn = document.getElementById('toggle-inspector-btn');
const inspectorDrawer = document.getElementById('inspector-drawer');

const CATEGORIES = [
  { id: 'all', label: 'All Sites' },
  { id: 'messaging', label: 'Messaging' },
  { id: 'social', label: 'Social Feeds' },
  { id: 'search', label: 'Search & Browser' },
];

async function handleFetch(rawUrl) {
  const normalized = normalizeUrl(rawUrl);
  if (!normalized) {
    setState({
      status: 'error',
      statusMessage: 'Enter a valid URL (e.g. https://github.com).',
    });
    return;
  }

  activeController?.abort();
  activeController = new AbortController();

  setState({
    inputUrl: normalized,
    status: 'loading',
    statusMessage: `Fetching metadata for ${normalized}…`,
  });

  try {
    const { meta, provider } = await fetchLinkMetadata(normalized, activeController.signal);
    const nextUrl = new URL(window.location.href);
    nextUrl.searchParams.set('url', normalized);
    window.history.replaceState({}, '', nextUrl);

    setState({
      meta,
      status: 'ready',
      sourceProvider: provider,
      statusMessage: '',
    });
    if (getState().inspectorOpen) {
      renderMetaEditor(inspectorDrawer, closeInspector);
    }
  } catch (err) {
    if (err.name === 'AbortError') return;
    setState({
      status: 'error',
      statusMessage: err.message,
    });
  }
}

function closeInspector() {
  setState({ inspectorOpen: false });
}

function renderFilters(activeCategory) {
  filterWrap.innerHTML = '';
  CATEGORIES.forEach((cat) => {
    const count =
      cat.id === 'all'
        ? PLATFORMS.length
        : PLATFORMS.filter((p) => p.category === cat.id).length;

    const btn = el(
      'button',
      {
        type: 'button',
        className: `filter-tab${activeCategory === cat.id ? ' is-active' : ''}`,
        'aria-pressed': activeCategory === cat.id ? 'true' : 'false',
        onClick: () => setState({ activeCategory: cat.id }),
      },
      [
        el('span', {}, cat.label),
        el('span', { className: 'filter-count' }, String(count)),
      ]
    );
    filterWrap.appendChild(btn);
  });
}

function renderApp(state) {
  submitBtn.disabled = state.status === 'loading';
  submitBtn.textContent = state.status === 'loading' ? 'Fetching…' : 'Preview';

  const showStatus = (state.status === 'loading' || state.status === 'error') && Boolean(state.statusMessage);
  statusBar.hidden = !showStatus;
  statusBar.className = `status-bar status-${state.status}`;
  statusBar.textContent = showStatus ? state.statusMessage : '';

  inspectorBtn.setAttribute('aria-expanded', state.inspectorOpen ? 'true' : 'false');
  inspectorBtn.classList.toggle('is-active', state.inspectorOpen);
  inspectorDrawer.hidden = !state.inspectorOpen;

  renderFilters(state.activeCategory);

  const visiblePlatforms =
    state.activeCategory === 'all'
      ? PLATFORMS
      : PLATFORMS.filter((p) => p.category === state.activeCategory);

  gridEl.innerHTML = '';
  visiblePlatforms.forEach((platform) => {
    gridEl.appendChild(createPreviewCard(platform, state.meta));
  });
}

function syncClearButton() {
  clearUrlBtn.hidden = !urlInput.value;
}

urlInput.addEventListener('input', syncClearButton);

clearUrlBtn.addEventListener('click', () => {
  urlInput.value = '';
  syncClearButton();
  urlInput.focus();
});

shareBtn.addEventListener('click', async () => {
  const projectUrl = `${window.location.origin}${window.location.pathname}`;
  try {
    await navigator.clipboard.writeText(projectUrl);
    shareBtn.textContent = 'Copied';
    setTimeout(() => (shareBtn.textContent = 'Share this project'), 1500);
  } catch {
    shareBtn.textContent = 'Copy failed';
    setTimeout(() => (shareBtn.textContent = 'Share this project'), 1500);
  }
});

document.addEventListener('keydown', (e) => {
  if (
    e.key === '/' &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)
  ) {
    e.preventDefault();
    urlInput.focus();
    urlInput.select();
  }
});

urlForm.addEventListener('submit', (e) => {
  e.preventDefault();
  handleFetch(urlInput.value);
});

inspectorBtn.addEventListener('click', () => {
  const next = !getState().inspectorOpen;
  setState({ inspectorOpen: next });
  if (next) {
    renderMetaEditor(inspectorDrawer, closeInspector);
  }
});

// Support ?url=... query param for shareable links
const params = new URLSearchParams(window.location.search);
const queryUrl = params.get('url');

subscribe(renderApp);

if (queryUrl) {
  urlInput.value = queryUrl;
  syncClearButton();
  renderApp(getState());
  handleFetch(queryUrl);
} else {
  urlInput.value = getState().inputUrl;
  syncClearButton();
  renderApp(getState());
}
