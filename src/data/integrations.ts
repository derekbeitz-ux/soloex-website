/**
 * Systems, categories and connection routes for the homepage
 * "nucleus" (hero) and "Build your stack" sections.
 *
 * Copied from the approved Concept E / Flagship spec.
 * DEREK TO CONFIRM: every entry in ROUTES below. Each one is shown to
 * visitors under the system's name on the "Your integration map" panel.
 * Edit a route here and both sections pick it up on the next build.
 */

export type CategoryId = 'all' | 'fin' | 'mfg' | 'doc' | 'com' | 'mkt' | 'data';

export interface Category {
  id: CategoryId;
  /** Chip label under the hero nucleus. */
  name: string;
  /** Caption eyebrow (rendered uppercase by CSS). */
  title: string;
  /** Caption sentence. */
  text: string;
}

/** Hero nucleus categories, in auto-tour order. */
export const CATEGORIES: Category[] = [
  { id: 'all', name: 'All systems', title: '28 systems · one nucleus', text: 'Salesforce and HubSpot at the center. Everything else wired in, synced both ways.' },
  { id: 'fin', name: 'Finance + ERP', title: 'Finance + ERP', text: 'Closed-won becomes a sales order. Invoices, payments and AR flow back to the account.' },
  { id: 'mfg', name: 'Manufacturing', title: 'Manufacturing', text: 'Quotes, orders and live inventory from the shop floor, plus MEIS-ready impact data.' },
  { id: 'doc', name: 'Contracts + Payments', title: 'Contracts + Payments', text: 'Quotes generated from the record, signed, filed and paid without anyone re-keying.' },
  { id: 'com', name: 'Email + Phone', title: 'Email, phone + Teams', text: 'Calls and email logged automatically. Deal alerts and closed-won handoffs in Slack.' },
  { id: 'mkt', name: 'Marketing + Events', title: 'Marketing + Events', text: 'Every registration becomes a campaign member. Engagement on every contact.' },
  { id: 'data', name: 'Data + Fundraising', title: 'Data + Fundraising', text: 'Firmographics on every account. Donations and wealth screening for nonprofits.' },
];

/** The 28 systems on the hero nucleus, in ring order (even index = inner ring, odd = outer ring). */
export const NUCLEUS_SYSTEMS: [name: string, category: Exclude<CategoryId, 'all'>][] = [
  ['NetSuite', 'fin'], ['QuickBooks', 'fin'], ['SAP', 'fin'], ['Sage Intacct', 'fin'], ['Deltek', 'fin'], ['Dynamics 365', 'fin'],
  ['Epicor', 'mfg'], ['NIST MEIS', 'mfg'], ['Infor', 'mfg'], ['JobBOSS', 'mfg'], ['Plex', 'mfg'],
  ['DocuSign', 'doc'], ['Stripe', 'doc'], ['Chargent', 'doc'], ['Conga', 'doc'],
  ['RingCentral', 'com'], ['Slack', 'com'], ['Outlook', 'com'], ['Gmail', 'com'],
  ['Eventbrite', 'mkt'], ['Pardot', 'mkt'], ['Mailchimp', 'mkt'], ['Cvent', 'mkt'], ['Zoom Webinars', 'mkt'],
  ['Apollo', 'data'], ['ZoomInfo', 'data'], ['Classy', 'data'], ['iWave', 'data'],
];

/** Mesh cross-links between nucleus systems, as index pairs into NUCLEUS_SYSTEMS. */
export const NUCLEUS_CROSS_LINKS: [number, number][] = [
  [0, 12], [1, 12], [0, 6], [4, 6], [6, 7], [8, 7], [12, 11], [11, 17],
  [14, 0], [16, 20], [20, 25], [18, 20], [19, 26], [26, 12], [25, 27], [2, 1],
];

/** The system highlighted on the nucleus even when not selected. */
export const NUCLEUS_HIGHLIGHT = 'NIST MEIS';

/**
 * How each system connects to Salesforce / HubSpot.
 * DEREK TO CONFIRM before launch.
 */
export const ROUTES: Record<string, string> = {
  'NetSuite': 'via Celigo',
  'QuickBooks': 'via Breadwinner',
  'Sage Intacct': 'Intacct native connector',
  'Dynamics 365': 'via Workato',
  'SAP': 'via MuleSoft',
  'Acumatica': 'native connector',
  'Deltek': 'via Workato',
  'Epicor': 'via custom API',
  'Infor': 'via iPaaS',
  'Plex': 'via custom API',
  'JobBOSS': 'via custom API',
  'Global Shop': 'via custom API',
  'NIST MEIS': 'MEIS-ready export',
  'DocuSign': 'native app',
  'Conga': 'native app',
  'Adobe Sign': 'native app',
  'PandaDoc': 'native app',
  'Stripe': 'Stripe connector',
  'Chargent': 'native app',
  'Authorize.net': 'via Chargent',
  'Outlook': 'Einstein Activity Capture',
  'Gmail': 'Einstein Activity Capture',
  'RingCentral': 'native CTI',
  'Aircall': 'native CTI',
  'Zoom Phone': 'native CTI',
  'Slack': 'native Slack app',
  'Asana': 'native app',
  'Jira': 'native app',
  'Account Engagement': 'native (Pardot)',
  'Mailchimp': 'native app',
  'Constant Contact': 'native app',
  'Eventbrite': 'campaign sync',
  'Cvent': 'campaign sync',
  'Zoom Webinars': 'campaign sync',
  'GoToWebinar': 'campaign sync',
  'Web forms': 'Web-to-Lead or Apex REST',
  'ZoomInfo': 'native app',
  'Apollo': 'native app',
  'D&B': 'native app',
  'Classy': 'native app',
  'Givebutter': 'native app',
  'iWave': 'native app',
};

/** "Build your stack" toggle groups (group label rendered uppercase by CSS). */
export const STACK_GROUPS: [group: string, systems: string[]][] = [
  ['Finance + ERP', ['NetSuite', 'QuickBooks', 'Sage Intacct', 'Dynamics 365', 'SAP', 'Acumatica', 'Deltek']],
  ['Manufacturing', ['Epicor', 'Infor', 'Plex', 'JobBOSS', 'Global Shop', 'NIST MEIS']],
  ['Contracts + Payments', ['DocuSign', 'Conga', 'Adobe Sign', 'PandaDoc', 'Stripe', 'Chargent', 'Authorize.net']],
  ['Email, Phone + Teams', ['Outlook', 'Gmail', 'RingCentral', 'Aircall', 'Zoom Phone', 'Slack', 'Asana', 'Jira']],
  ['Marketing + Events', ['Account Engagement', 'Mailchimp', 'Constant Contact', 'Eventbrite', 'Cvent', 'Zoom Webinars', 'GoToWebinar', 'Web forms']],
  ['Data + Fundraising', ['ZoomInfo', 'Apollo', 'D&B', 'Classy', 'Givebutter', 'iWave']],
];

/** Pre-selected systems when the page loads. */
export const DEFAULT_STACK = ['Gmail', 'Slack', 'QuickBooks', 'DocuSign', 'Account Engagement'];
