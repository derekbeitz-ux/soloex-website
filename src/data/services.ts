// The six services. The nav dropdown, footer, /services hub and every
// /services/<slug> page (src/pages/services/[slug].astro) read from here.
// Keep docs/03-copy-and-content-bank.md in step.
//
// Rules for this file: no invented stats, client names or claims. Case
// studies come from src/data/work.ts (word for word). Anything that needs
// a fact we don't have is marked TODO(Derek).

export interface Faq {
  q: string;
  a: string;
}

export interface Service {
  slug: string;
  name: string;
  /** One line for the hub card. */
  short: string;
  /** Page H1 as [before, accent word (italic), after]. */
  h1: [string, string, string];
  /** Hero subhead, about two lines. */
  lede: string;
  title: string;
  description: string;
  /** 5 to 7 short bullets. */
  included: string[];
  /** Closest case study: index into PROJECTS in src/data/work.ts. */
  caseStudy: number;
  faqs: [Faq, Faq, Faq];
  /** Extra block shown with "What's included". */
  extra?: 'integrations' | 'migrations' | 'marketing' | 'support';
  /** Old /services anchor this replaces, so old links still land. */
  legacyId?: string;
}

/** "How it works": the same four steps on every service page. */
export const STEPS: { name: string; text: string }[] = [
  { name: 'Call', text: "A free 30-minute call. You tell us what's going on, and we tell you honestly whether we're the right fit." },
  { name: 'Written scope', text: 'Every line of work gets an hour estimate and a date before we build anything.' },
  { name: 'Build and test in a sandbox', text: 'The work is built and tested in a sandbox, never straight in your live org.' },
  { name: 'Go live and handover', text: 'Released with your team in the room, then documented and handed over.' },
];

/** Migrations page: the three paths. */
export const MIGRATION_PATHS: { from: string; to: string; text: string }[] = [
  {
    from: 'HubSpot',
    to: 'Salesforce',
    text: 'For teams that have outgrown HubSpot and need Salesforce. Contacts, companies, deals and their history come across, and workflows are rebuilt as Salesforce automation.',
  },
  {
    from: 'Salesforce',
    to: 'HubSpot',
    text: 'For teams that want a simpler system their people will use. Accounts, contacts, opportunities and history move over, and automation is rebuilt as HubSpot workflows.',
  },
  {
    from: 'Pardot',
    to: 'HubSpot',
    text: 'Account Engagement (formerly Pardot) prospects, lists, forms and nurture programs moved into HubSpot Marketing Hub, with consent and opt-outs carried across.',
  },
];

/** Marketing automation page: the two platforms. */
export const MARKETING_PLATFORMS: { name: string; text: string; items: string[] }[] = [
  {
    name: 'Account Engagement (Pardot)',
    text: 'Salesforce\'s marketing automation, for teams that run sales in Salesforce.',
    items: ['Forms, landing pages and email templates', 'Engagement Studio nurture programs', 'Scoring, grading and assignment to reps', 'Salesforce campaign sync and reporting'],
  },
  {
    name: 'HubSpot Marketing Hub',
    text: 'HubSpot\'s marketing tools, for teams that run on HubSpot or want marketing and CRM in one place.',
    items: ['Forms, landing pages and email', 'Workflows and lead nurturing', 'Lead scoring and lifecycle stages', 'Campaign and attribution reporting'],
  },
];

export const SERVICES: Service[] = [
  {
    slug: 'salesforce-implementation',
    name: 'Salesforce implementation',
    short: 'A Salesforce org built from the ground up, around how your team sells, serves and reports.',
    h1: ['Salesforce, built ', 'right', '.'],
    lede: 'We scope it, design it and build it, then stay with your team through go-live. No abandoned half-builds.',
    title: 'Salesforce implementation | Soloex.io',
    description:
      'Salesforce implementation from the ground up: discovery, data model, build, sandbox testing, training and go-live. Scoped in writing with hours and dates.',
    included: [
      'Discovery and requirements with the people who will use it',
      'Data model and solution design',
      'The build: objects, flows and automation',
      'Reports and dashboards your leaders will open',
      'Testing in a sandbox before go-live',
      'Training and documentation for your team',
      'Go-live support',
    ],
    caseStudy: 1,
    faqs: [
      {
        q: 'Which Salesforce clouds do you work with?',
        a: "Sales Cloud, Service Cloud, Marketing Cloud Growth, Marketing Cloud Account Engagement, Financial Services Cloud, Health Cloud and Education Cloud. Derek is also a member of Salesforce's Automotive Cloud beta program.",
      },
      {
        q: 'Can you finish a build someone else started?',
        a: 'Yes. We start by reviewing what is already there, usually with a free Org Diagnostic, then scope what it takes to finish it properly.',
      },
      {
        q: 'How long does an implementation take?',
        a: 'It depends on the scope. You get a written scope with an hour estimate and a date on every line before any work starts, so you know before we begin.',
      },
    ],
    legacyId: 'implement',
  },
  {
    slug: 'hubspot-implementation',
    name: 'HubSpot implementation',
    short: 'HubSpot set up so marketing, sales and service share one clean record of every customer.',
    h1: ['HubSpot, set up to ', 'last', '.'],
    lede: 'Properties, pipelines, workflows and reports configured around how your team works, not the default template.',
    title: 'HubSpot implementation | Soloex.io',
    description:
      'HubSpot implementation and clean-up: properties, pipelines, lifecycle stages, workflows, reporting and integrations, configured around your process.',
    included: [
      'A fresh setup, or a review of the portal you already have',
      'Properties, pipelines and lifecycle stages',
      'Workflows, sequences and lead routing',
      'Reports and dashboards built on data you can trust',
      'Connections to the tools you already run',
      'Training and documentation for your team',
    ],
    caseStudy: 0,
    faqs: [
      {
        q: 'Can you fix a portal we already have?',
        a: 'Yes. We review the portal first, usually with a free Org Diagnostic, then scope the clean-up line by line.',
      },
      {
        q: 'Do you work with HubSpot and Salesforce together?',
        a: 'Yes. If the two are syncing, we look at the connector and where the two systems disagree, and decide with you which one owns each field.',
      },
      {
        q: 'Are you HubSpot certified?',
        a: 'Yes. We are HubSpot certified and a certified Salesforce Partner, so we can work on either side of a mixed setup.',
      },
    ],
  },
  {
    slug: 'integrations',
    name: 'Integrations',
    short: 'Your ERP, contracts, payments, phones and events, wired into Salesforce and HubSpot.',
    h1: ['Every system, ', 'connected', '.'],
    lede: 'We wire your ERP, contracts, payments, phones and events into Salesforce and HubSpot, so data moves once and in the right direction.',
    title: 'Salesforce and HubSpot integrations | Soloex.io',
    description:
      'Connect NetSuite, QuickBooks, DocuSign, Eventbrite and the rest of your stack to Salesforce and HubSpot. Mapped, built in a sandbox, tested and documented.',
    included: [
      'A map of every system and the data that moves between them',
      'Field mapping, with one source of truth for every field',
      'Native connectors, Zapier, Make.com or custom builds',
      'Testing in a sandbox before anything goes live',
      'Documentation of every connection, handed to your team',
    ],
    caseStudy: 2,
    faqs: [
      {
        q: 'Which systems can you connect?',
        a: 'The ones listed on this page are a good start: finance and ERP, manufacturing, contracts and payments, email and phone, marketing and events, and data and fundraising tools. If yours is not listed, ask us on the call.',
      },
      {
        q: 'Native connector, Zapier or custom?',
        a: 'Whichever holds up for your volume and your data. We use a native connector where one does the job, Zapier or Make.com where that is simpler, and a custom build when neither is enough. The written scope says which and why.',
      },
      {
        q: 'Who looks after the integration after go-live?',
        a: 'You own it. Every connection is documented and handed over. If you want us to keep an eye on it, ongoing support is available by the hour.',
      },
    ],
    extra: 'integrations',
  },
  {
    slug: 'migrations',
    name: 'Migrations',
    short: 'HubSpot to Salesforce, Salesforce to HubSpot, or Pardot to HubSpot, with your history intact.',
    h1: ['Move platforms. Keep your ', 'history', '.'],
    lede: 'HubSpot to Salesforce, Salesforce to HubSpot, or Pardot to HubSpot. We clean the data before it moves, not after.',
    title: 'CRM migrations: HubSpot, Salesforce and Pardot | Soloex.io',
    description:
      'Migrations from HubSpot to Salesforce, Salesforce to HubSpot, and Pardot to HubSpot: audit, field mapping, clean-up, phased cutover and validation.',
    included: [
      'An audit of the source system and a full field map',
      'Data clean-up before the move',
      'Historical records carried over',
      'Automations and workflows rebuilt in the new platform',
      'Integrations re-wired to the new system',
      'A phased cutover plan with a rollback',
      'Validation after the move',
    ],
    caseStudy: 0,
    faqs: [
      {
        q: 'Will we lose any data?',
        a: 'Historical records come across, and we clean the data before it moves so you are not migrating old problems. After cutover we validate the new system against the old one.',
      },
      {
        q: 'How long does a migration take?',
        a: 'It depends on how much data and automation you have. One Salesforce to HubSpot migration took six weeks, end to end. Yours gets a date on every line in the written scope.',
      },
      {
        q: 'Can our team keep working during the move?',
        a: 'Yes. We plan a phased cutover with a rollback, so your team keeps working in the old system until the new one is ready.',
      },
    ],
    extra: 'migrations',
    legacyId: 'migrate',
  },
  {
    slug: 'marketing-automation',
    name: 'Marketing automation',
    short: 'Account Engagement (Pardot) and HubSpot Marketing Hub, set up to hand sales leads worth calling.',
    h1: ['Marketing that fills the ', 'pipeline', '.'],
    lede: 'Account Engagement (formerly Pardot) and HubSpot Marketing Hub, set up so campaigns run on their own and sales sees where every lead came from.',
    title: 'Marketing automation: Account Engagement and HubSpot | Soloex.io',
    description:
      'Marketing automation in Account Engagement (Pardot) and HubSpot Marketing Hub: forms, nurture programs, lead scoring, routing and campaign reporting.',
    included: [
      'Email templates, forms and landing pages',
      'Nurture programs that run on their own',
      'Lead scoring and routing to the right rep',
      'Campaign tracking and reporting on what produced pipeline',
      'A clean sync between your marketing tool and your CRM',
      'Tidy lists, consent and opt-outs',
    ],
    caseStudy: 3,
    faqs: [
      {
        q: 'Account Engagement or Marketing Hub: which should we use?',
        a: 'Usually the one that matches your CRM. Account Engagement fits teams that sell in Salesforce, and Marketing Hub fits teams on HubSpot. We will tell you honestly on the call if your setup points the other way.',
      },
      {
        q: 'Can you move us from Pardot to HubSpot?',
        a: 'Yes. That is one of the migration paths we cover. See the migrations page for how it works.',
      },
      {
        q: 'Will sales see where leads come from?',
        a: 'Yes. Campaign tracking and the sync to your CRM are part of the setup, so sales can see which campaign a lead came from.',
      },
    ],
    extra: 'marketing',
  },
  {
    slug: 'ongoing-support',
    name: 'Ongoing support',
    short: 'A senior Salesforce and HubSpot resource when you need one, by the hour, with no minimum term.',
    h1: ['Senior help, by the ', 'hour', '.'],
    lede: 'Part-time alongside your team, or one-off fixes when something breaks. A direct line to Derek, not a ticket queue.',
    title: 'Ongoing Salesforce and HubSpot support | Soloex.io',
    description:
      'Ongoing Salesforce and HubSpot support at $175/hour, or $150/hour for nonprofits. Admin, fixes, reports and development. No minimum term.',
    included: [
      'Admin work: users, permissions, fields and page layouts',
      'Fixes to flows, workflows and automations',
      'New reports and dashboards when you need them',
      "Development when configuration isn't enough",
      'A second opinion before you build or buy',
      'Backup for your own admin when the work piles up',
    ],
    // TODO(Derek): none of our published case studies is a support engagement.
    // Using the closest (a full university operation). Swap in a support story when you have one.
    caseStudy: 2,
    faqs: [
      {
        q: 'How is support billed?',
        // TODO(Derek): add the billing increment and invoicing schedule (e.g. "billed in 15-minute increments, invoiced monthly").
        a: '$175 an hour, or $150 an hour for nonprofits. There is no minimum term.',
      },
      {
        q: 'Can we have a monthly retainer instead?',
        a: 'Yes. A retainer is hourly from a monthly bucket, with flexible scope and continuous availability.',
      },
      {
        q: 'Who will we work with?',
        // TODO(Derek): confirm this answer, or name who else on the team may do support work.
        a: 'Derek. You get a direct line to him, not a ticket queue.',
      },
    ],
    extra: 'support',
    legacyId: 'optimize',
  },
];
