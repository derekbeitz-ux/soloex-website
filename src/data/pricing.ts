// Single source of truth for prices. Used by src/components/PricingCards.astro
// on /pricing, /health-check and /services. Change a price here and it
// changes everywhere. Keep docs/03-copy-and-content-bank.md in step.

/** The one booking link for every "Book a call" button and link (Google Calendar appointment page). */
export const BOOKING_URL = 'https://calendar.app.google/k9dFt5Mes3cMu4pd7';

export interface Plan {
  name: string;
  /** Small label on the highlighted card. */
  badge?: string;
  featured?: boolean;
  /** Word shown before the price, e.g. "From". */
  prefix?: string;
  price: string;
  /** Shown after the price, e.g. "/hour". */
  unit?: string;
  /** A second price line that must stay readable, e.g. the nonprofit rate. */
  altPrice?: string;
  note?: string;
  features: string[];
  cta: { label: string; href: string; external?: boolean };
}

export const PLANS: Plan[] = [
  {
    name: 'Org Diagnostic',
    price: 'Free',
    note: 'Read-only. Nothing to pay.',
    features: [
      'Salesforce or HubSpot, reviewed read-only',
      'Written report within 5 business days',
      'Prioritized fix list with hour estimates and dates',
      '30-minute walkthrough of the findings',
      'Yours to keep, whether you hire us or not',
    ],
    cta: { label: 'Request your diagnostic', href: '/health-check#diagnostic' },
  },
  {
    name: 'Project work',
    badge: 'Fixed quote',
    featured: true,
    prefix: 'From',
    price: '$2,500',
    note: 'Quoted per project.',
    features: [
      'Implementations, migrations and integrations',
      'Free call, then a written scope with hours and dates on every line',
      'The price holds unless the scope changes',
      'Built and tested in a sandbox before anything goes live',
    ],
    cta: { label: 'Book a 30-minute call', href: BOOKING_URL, external: true },
  },
  {
    name: 'Ongoing support',
    price: '$175',
    unit: '/hour',
    altPrice: '$150/hour for nonprofits',
    features: [
      'Part-time alongside your team, or one-off fixes',
      'Admin, development or a second opinion',
      'Direct line to Derek, no ticket queue',
      'No minimum term',
      'Flat monthly retainers available',
    ],
    cta: { label: 'Book a 30-minute call', href: BOOKING_URL, external: true },
  },
];
