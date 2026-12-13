import { renderDiscord } from './discord.js';
import { renderSlack } from './slack.js';
import { renderTwitter } from './twitter.js';
import { renderIMessage, renderInstagram, renderWhatsApp } from './messaging.js';
import { renderBrowserTab, renderFacebook, renderGoogle, renderLinkedIn } from './socialSearch.js';

export const PLATFORMS = [
  {
    id: 'discord',
    name: 'Discord',
    category: 'messaging',
    note: 'Uses og:site_name, og:title, og:description, og:image & theme-color',
    render: renderDiscord,
  },
  {
    id: 'imessage',
    name: 'iMessage / Text',
    category: 'messaging',
    note: 'Apple Rich Link card (og:image + og:title + domain)',
    render: renderIMessage,
  },
  {
    id: 'slack',
    name: 'Slack',
    category: 'messaging',
    note: 'Unfurl with favicon, site name, title, description & image',
    render: renderSlack,
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    category: 'messaging',
    note: 'Compact bubble preview with URL + title + description',
    render: renderWhatsApp,
  },
  {
    id: 'instagram',
    name: 'Instagram DM',
    category: 'social',
    note: 'Direct message rich link card',
    render: renderInstagram,
  },
  {
    id: 'twitter',
    name: 'X (Twitter)',
    category: 'social',
    note: 'Respects twitter:card (summary_large_image vs summary)',
    render: renderTwitter,
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    category: 'social',
    note: '1.91:1 image crop with title & domain footer',
    render: renderLinkedIn,
  },
  {
    id: 'facebook',
    name: 'Facebook',
    category: 'social',
    note: 'Feed link share with uppercase domain & 1-line description',
    render: renderFacebook,
  },
  {
    id: 'google',
    name: 'Google Search',
    category: 'search',
    note: '60-char title & ~158-char meta description',
    render: renderGoogle,
  },
  {
    id: 'browser',
    name: 'Browser Tab',
    category: 'search',
    note: 'Favicon, <title>, and omnibox URL',
    render: renderBrowserTab,
  },
];
