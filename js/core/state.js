import { createMetadata } from './metaParser.js';

export const PRESET_LINKS = [
  {
    label: 'GitHub',
    meta: createMetadata({
      url: 'https://github.com/features/copilot',
      siteName: 'GitHub',
      title: 'GitHub Copilot · Your AI pair programmer',
      description:
        'GitHub Copilot works alongside you directly in your editor, suggesting whole lines or entire functions for dozens of languages.',
      image: 'https://github.githubassets.com/images/modules/site/social-cards/copilot-ga.png',
      themeColor: '#1f2328',
      twitterCard: 'summary_large_image',
    }),
  },
  {
    label: 'Stripe',
    meta: createMetadata({
      url: 'https://stripe.com/payments',
      siteName: 'Stripe',
      title: 'Stripe Payments | Payment Processing Platform for the Internet',
      description:
        'Accept payments online, in person, and around the world with a payments solution built for any business—from scaling startups to global enterprises.',
      image: 'https://images.ctfassets.net/fzn2n1nzq965/3AGidihOJl4nH9D1vDjM84/9540155d584be52fc54c443b6efa4ae6/homepage.png',
      themeColor: '#635bff',
      twitterCard: 'summary_large_image',
    }),
  },
  {
    label: 'MDN Docs',
    meta: createMetadata({
      url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Element/meta',
      siteName: 'MDN Web Docs',
      title: '<meta>: The metadata element - HTML: HyperText Markup Language | MDN',
      description:
        'The <meta> HTML element represents metadata that cannot be represented by other HTML meta-related elements, like <base>, <link>, <script>, <style> or <title>.',
      image: 'https://developer.mozilla.org/mdn-social-share.cd6c4a5a.png',
      themeColor: '#83d0f2',
      twitterCard: 'summary_large_image',
    }),
  },
];

const listeners = new Set();

const state = {
  inputUrl: PRESET_LINKS[0].meta.url,
  meta: PRESET_LINKS[0].meta,
  status: 'ready', // 'ready' | 'loading' | 'error'
  statusMessage: 'Showing sample preview. Paste any URL above to fetch live tags.',
  sourceProvider: 'Sample preset',
  activeCategory: 'all', // 'all' | 'messaging' | 'social' | 'search'
  inspectorOpen: false,
  darkCards: false,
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
