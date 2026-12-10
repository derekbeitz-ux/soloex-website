/**
 * Every system Soloex connects to Salesforce and HubSpot. One list drives the
 * hero nucleus, "Build your stack", the /services/integrations systems list
 * and the "90+ systems connected" count.
 *
 * Rules:
 * - Never put a client name in this file. Products and connectors only.
 * - `route` is how the system connects. Where Derek's list names a route
 *   (e.g. NetSuite via Celigo) it is also shown in the label (`given: true`).
 * - Every route was confirmed by Derek (2026-12-09).
 */

export type CategoryId = 'all' | 'sf' | 'hs' | 'fin' | 'mfg' | 'doc' | 'com' | 'mkt' | 'data' | 'auto' | 'np';
export type SystemCat = Exclude<CategoryId, 'all'>;

export interface System {
  /** Unique name: used in ?stack= URLs, the integration map and the form. */
  name: string;
  /** What visitors see on pills and chips (name plus route where one is given). */
  label: string;
  /** Shorter label for the compact phone nucleus, when the name is long. */
  short: string;
  route: string;
  cat: SystemCat;
}

export interface Group {
  id: SystemCat;
  /** Full group name (Build your stack tabs, services page). */
  name: string;
  /** Short chip label under the hero nucleus. */
  chip: string;
}

export const GROUPS: Group[] = [
  { id: 'sf', name: 'Salesforce products', chip: 'Salesforce' },
  { id: 'hs', name: 'HubSpot products', chip: 'HubSpot' },
  { id: 'fin', name: 'Finance + ERP', chip: 'Finance + ERP' },
  { id: 'mfg', name: 'Manufacturing + MEP', chip: 'Manufacturing' },
  { id: 'doc', name: 'Contracts + payments', chip: 'Contracts' },
  { id: 'com', name: 'Email, phone + teams', chip: 'Email + phone' },
  { id: 'mkt', name: 'Marketing + events', chip: 'Marketing' },
  { id: 'data', name: 'Data + prospecting', chip: 'Data' },
  { id: 'auto', name: 'Automation + BI', chip: 'Automation' },
  { id: 'np', name: 'Nonprofit + other', chip: 'Nonprofit + other' },
];

// [name, route, route given in Derek's list?, short label?]
type Row = [name: string, route: string, given?: boolean, short?: string];
const SF = 'Salesforce product';
const HS = 'HubSpot product';

const RAW: Record<SystemCat, Row[]> = {
  sf: [
    ['Sales Cloud', SF], ['Service Cloud', SF], ['Salesforce CPQ', SF], ['Experience Cloud', SF],
    ['Account Engagement (Pardot)', SF, false, 'Account Engagement'], ['Einstein Activity Capture', SF],
    ['Nonprofit Cloud', SF], ['Financial Services Cloud', SF, false, 'Financial Services'], ['Health Cloud', SF],
    ['Automotive Cloud', SF], ['Marketing Cloud Growth', SF], ['CRM Analytics', SF], ['Salesforce Starter', SF],
  ],
  hs: [
    ['Sales Hub', HS], ['Marketing Hub', HS], ['Content Hub (CMS)', HS, false, 'Content Hub'], ['Operations Hub', HS],
    ['Service Hub', HS], ['Commerce Hub', HS], ['Breeze Intelligence', HS],
  ],
  fin: [
    ['NetSuite', 'via Celigo', true], ['QuickBooks', 'via Breadwinner', true], ['Xero', 'via Breadwinner', true],
    ['Sage Intacct', 'Intacct native connector'],
    ['Sage PFW', 'via API'],
    ['MYOB', 'via API'],
    ['Dynamics 365', 'via Workato'], ['SAP', 'via MuleSoft'], ['Acumatica', 'native connector'], ['Deltek', 'via Workato'],
    ['iMIS', 'via API'],
  ],
  mfg: [
    ['NIST MEP MEIS', 'MEIS-ready export'], ['Epicor', 'via custom API'], ['Infor', 'via iPaaS'], ['Plex', 'via custom API'],
    ['JobBOSS', 'via custom API'], ['Global Shop', 'via custom API'],
  ],
  doc: [
    ['DocuSign', 'native app'], ['Conga Composer', 'native app'], ['Conga Sign', 'native app'], ['Adobe Sign', 'native app'],
    ['PandaDoc', 'native app'], ['Stripe', 'Stripe connector'], ['Chargent', 'native app'], ['Authorize.net', 'via Chargent'],
  ],
  com: [
    ['Outlook', 'Einstein Activity Capture'], ['Gmail', 'Einstein Activity Capture'], ['Microsoft Teams', 'native app'],
    ['Slack', 'native Slack app'], ['Google Workspace', 'native app'], ['RingCentral', 'native CTI'], ['Aircall', 'native CTI'],
    ['Zoom Phone', 'native CTI'], ['Frontspin', 'native app'], ['Asana', 'native app'], ['Jira', 'native app'],
    ['Monday.com', 'via middleware'],
    ['Intercom', 'native app'],
    ['Discourse', 'via API'],
    ['WeChat', 'via Email-to-Case + Flow'],
  ],
  mkt: [
    ['Mailchimp', 'native app'], ['Constant Contact', 'native app'], ['Marketo', 'native sync connector'], ['Eloqua', 'native sync connector'],
    ['Customer.io', 'via API'],
    ['Eventbrite', 'via Beaufort 12', true], ['Cvent', 'campaign sync'], ['Zoom Webinars', 'campaign sync'],
    ['GoToWebinar', 'campaign sync'],
    ['CPA Academy', 'via Apps Script import'],
    ['WordPress', 'via form handler'], ['Gravity Forms', 'via form handler'], ['Web forms', 'Web-to-Lead or Apex REST'],
  ],
  data: [
    ['ZoomInfo', 'native app'], ['Apollo', 'native app'], ['Seamless.ai', 'native app'], ['Clay', 'native app'],
    ['LinkedIn Sales Navigator', 'native app', false, 'Sales Navigator'], ['D&B', 'native app'], ['Gong', 'native app'],
    ['La Growth Machine', 'native app'],
  ],
  auto: [
    ['Zapier', 'iPaaS connector'], ['Make', 'iPaaS connector'], ['Workato', 'iPaaS connector'], ['Boomi', 'iPaaS connector'],
    ['MuleSoft', 'Salesforce product'], ['Power BI', 'via Salesforce connector'], ['DLRS', 'AppExchange package'],
    ['Keragon', 'HIPAA automation platform'],
  ],
  np: [
    ['Classy', 'native app'], ['Givebutter', 'native app'], ['iWave', 'native app'],
    ['Jobber', 'via Zapier'],
    ['Absorb LMS', 'via API'],
    ['Spruce Health', 'via Keragon'],
  ],
};

export const SYSTEMS: System[] = GROUPS.flatMap((g) =>
  RAW[g.id].map(([name, route, given, short]) => ({
    name,
    route,
    cat: g.id,
    label: given ? `${name} ${route}` : name,
    short: short ?? name,
  })),
);

export const SYSTEM_BY_NAME = new Map(SYSTEMS.map((s) => [s.name, s]));

/** "90+": the count rounded down to the nearest ten. */
export const SYSTEM_COUNT_LABEL = `${Math.floor(SYSTEMS.length / 10) * 10}+ systems connected`;

/** How each system connects (shown on the "Your integration map" panel). */
export const ROUTES: Record<string, string> = Object.fromEntries(SYSTEMS.map((s) => [s.name, s.route]));

/** Build your stack and the services page: [group name, system names]. */
export const STACK_GROUPS: [group: string, systems: string[]][] = GROUPS.map((g) => [
  g.name,
  SYSTEMS.filter((s) => s.cat === g.id).map((s) => s.name),
]);

/** Hero chips: "All systems" plus one per group. */
export const CATEGORIES: { id: CategoryId; name: string }[] = [
  { id: 'all', name: 'All systems' },
  ...GROUPS.map((g) => ({ id: g.id as CategoryId, name: g.chip })),
];

/**
 * The most common systems: the hero's opening set, and the only set shown
 * when the visitor prefers reduced motion. First 12 = the compact ring.
 */
export const COMMON = [
  'Sales Cloud', 'Marketing Hub', 'NetSuite', 'QuickBooks', 'DocuSign', 'Slack',
  'Outlook', 'Account Engagement (Pardot)', 'Stripe', 'Mailchimp', 'ZoomInfo', 'Zapier',
  'Gmail', 'Sales Hub', 'RingCentral', 'Eventbrite',
];

/** After the common set, the hero cycles through these groupings (about 16 each). */
export const HERO_SET_CATS: SystemCat[][] = [['sf'], ['hs', 'auto'], ['fin'], ['mfg', 'doc'], ['com'], ['mkt'], ['data', 'np']];

/** Highlighted on the nucleus even when not selected. */
export const NUCLEUS_HIGHLIGHT = 'NIST MEP MEIS';

/** Pre-selected systems when the page loads. */
export const DEFAULT_STACK = ['Gmail', 'Slack', 'QuickBooks', 'DocuSign', 'Mailchimp'];

/**
 * Build your stack: the tools people run alongside Salesforce and HubSpot, so
 * the Salesforce and HubSpot product groups are left out (they stay in the
 * hero orb and on /services/integrations). `top` is each group's most common
 * 5 to 7 systems, shown while the group is collapsed; `rest` sits behind the
 * "+ N more" pill.
 */
const STACK_TOP: Partial<Record<SystemCat, string[]>> = {
  fin: ['NetSuite', 'QuickBooks', 'Xero', 'Sage Intacct', 'Dynamics 365', 'SAP'],
  mfg: ['NIST MEP MEIS', 'Epicor', 'Infor', 'Plex', 'JobBOSS'],
  doc: ['DocuSign', 'Conga Composer', 'Adobe Sign', 'PandaDoc', 'Stripe', 'Chargent'],
  com: ['Outlook', 'Gmail', 'Microsoft Teams', 'Slack', 'RingCentral', 'Aircall', 'Zoom Phone'],
  mkt: ['Mailchimp', 'Constant Contact', 'Marketo', 'Eventbrite', 'Zoom Webinars', 'Web forms'],
  data: ['ZoomInfo', 'Apollo', 'LinkedIn Sales Navigator', 'Clay', 'Gong'],
  auto: ['Zapier', 'Make', 'Workato', 'MuleSoft', 'Power BI'],
  np: ['Classy', 'Givebutter', 'iWave', 'Jobber', 'Absorb LMS'],
};
export const STACK_PICKER = GROUPS.filter((g) => STACK_TOP[g.id]).map((g) => {
  const top = STACK_TOP[g.id]!;
  const all = SYSTEMS.filter((s) => s.cat === g.id);
  for (const n of top) if (!all.some((s) => s.name === n)) throw new Error(`integrations.ts: ${n} is not in ${g.name}`);
  return {
    id: g.id,
    name: g.name,
    top: top.map((n) => SYSTEM_BY_NAME.get(n)!),
    rest: all.filter((s) => !top.includes(s.name)),
  };
});
const PICKABLE = new Set(STACK_PICKER.flatMap((g) => [...g.top, ...g.rest].map((s) => s.name)));
for (const n of DEFAULT_STACK) if (!PICKABLE.has(n)) throw new Error(`integrations.ts: default stack has ${n}, which Build your stack does not offer`);

// Fail the build if a list above names a system that does not exist.
for (const n of [...COMMON, ...DEFAULT_STACK, NUCLEUS_HIGHLIGHT]) {
  if (!SYSTEM_BY_NAME.has(n)) throw new Error(`integrations.ts: unknown system ${n}`);
}
