import { createMetadata } from './metaParser.js';

export const REPO_URL = 'https://github.com/ejrad/EmbedPreview';
export const SITE_URL = 'https://ejrad.github.io/EmbedPreview/';

export const DEFAULT_META = createMetadata({
  url: SITE_URL,
  siteName: 'EmbedPreview',
  title: 'EmbedPreview — Link Card & OpenGraph Previewer',
  description:
    'Preview how any link looks across Discord, Slack, X, iMessage, WhatsApp, Instagram, LinkedIn, Facebook, Google Search, and Browser Tabs.',
  favicon:
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%239CB080' stroke-width='2'%3E%3Cpath d='M12 3l9 9-9 9-9-9 9-9z'/%3E%3C/svg%3E",
  themeColor: '#9CB080',
  twitterCard: 'summary',
});

const listeners = new Set();

const state = {
  inputUrl: DEFAULT_META.url,
  meta: DEFAULT_META,
  status: 'ready', // 'ready' | 'loading' | 'error'
  statusMessage: '',
  sourceProvider: 'Default site',
  activeCategory: 'all', // 'all' | 'messaging' | 'social' | 'search'
  inspectorOpen: false,
};

export function getState() {
  return state;
}

export function setState(patch) {
  Object.assign(state, typeof patch === 'function' ? patch(state) : patch);
  listeners.forEach((fn) => fn(state));
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
