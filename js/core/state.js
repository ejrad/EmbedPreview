import { createMetadata } from './metaParser.js';

export const REPO_URL = 'https://github.com/ejrad/EmbedPreview';
export const SITE_URL = 'https://ejrad.github.io/EmbedPreview/';

export const DEFAULT_META = createMetadata({
  url: 'https://github.com/',
  siteName: 'GitHub',
  title: 'GitHub · Change is constant. GitHub keeps you ahead.',
  description:
    'Join the world’s most widely adopted, AI-powered developer platform where millions of developers, businesses, and the largest open source community build software that advances humanity.',
  image: 'https://github.githubassets.com/assets/campaign-social-031d6161fa10.png',
  favicon: 'https://github.githubassets.com/favicons/favicon.svg',
  themeColor: '#1e2327',
  twitterCard: 'summary_large_image',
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
  darkPreviews: false,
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
