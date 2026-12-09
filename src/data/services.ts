// The six services: nav dropdown, footer, the /services hub and the
// /services/<slug> pages all read from here. Keep docs/03 in step.

export interface Service {
  slug: string;
  name: string;
  /** One line for the hub card. */
  short: string;
  /** Page H1, rendered as `${h1[0]} <em>${h1[1]}</em>`. */
  h1: [string, string];
  lede: string;
  title: string;
  description: string;
  included: string[];
  fit: string[];
  /** Optional line under the list (e.g. systems we connect). */
  extra?: string;
  /** Optional project from Selected work (index into PROJECTS in src/data/work.ts), shown word for word. */
  proof?: number;
  /** Which pricing plan applies (index into PLANS). */
  plan: 1 | 2;
  /** Old /services anchor this replaces, kept so old links still land. */
  legacyId?: string;
}

export const SERVICES: Service[] = [
  {
    slug: 'salesforce-implementation',
    name: 'Salesforce implementation',
    short: 'A Salesforce org built from the ground up, around how your team sells, serves and reports.',
    h1: ['Salesforce,', 'built right the first time.'],
    lede: 'We scope it, design it and build it, then stay in the room while your team goes live. No abandoned half-builds, and nothing figured out in production.',
    title: 'Salesforce implementation | Soloex.io',
    description:
      'Salesforce implementation from the ground up: discovery, data model, build, testing in a sandbox, training and go-live support. Scoped in writing with hours and dates.',
    included: [
      'Discovery and requirements with the people who will use it',
      'Data model and solution design',
      'The build: objects, flows and automation',
      'Reports and dashboards your leaders will actually open',
      'Testing in a sandbox before anything goes live',
      'Training, documentation and go-live support',
    ],
    fit: [
      "You're setting up Salesforce for the first time.",
      "You're moving off spreadsheets and inboxes onto a real system.",
      'A past build stalled halfway and needs finishing properly.',
    ],
    proof: 1,
    plan: 1,
    legacyId: 'implement',
  },
  {
    slug: 'hubspot-implementation',
    name: 'HubSpot implementation',
    short: 'HubSpot set up so marketing, sales and service share one clean record of every customer.',
    h1: ['HubSpot,', 'set up to last.'],
    lede: "Properties, pipelines, workflows and reporting configured around your process, not the default template. We're HubSpot certified, and we build it the way we'd want to inherit it.",
    title: 'HubSpot implementation | Soloex.io',
    description:
      'HubSpot implementation and clean-up: properties, pipelines, lifecycle stages, workflows, reporting and integrations, configured around your process.',
    included: [
      'A fresh setup, or an audit of the portal you already have',
      'Properties, pipelines and lifecycle stages',
      'Workflows, sequences and lead routing',
      'Reports and dashboards built on data you can trust',
      'Connections to the tools you already run',
      'Training and documentation for your team',
    ],
    fit: [
      "You've bought HubSpot and need it set up properly.",
      'Your portal grew without a plan and nobody trusts the data.',
      'You run HubSpot next to Salesforce and the two disagree.',
    ],
    plan: 1,
  },
  {
    slug: 'integrations',
    name: 'Integrations',
    short: 'Your ERP, contracts, payments, phones and events, wired into Salesforce and HubSpot.',
    h1: ['Every system,', 'talking to the others.'],
    lede: "We connect the tools you already run to Salesforce and HubSpot so data moves once, in the right direction, without copy and paste. Native connectors where they hold up, Zapier, Make.com or custom work where they don't.",
    title: 'Salesforce and HubSpot integrations | Soloex.io',
    description:
      'Integrations between Salesforce, HubSpot and the rest of your stack: ERP, contracts, payments, phones and events. Mapped, built, tested and documented.',
    included: [
      'A map of every system and where each piece of data lives',
      'Field mapping, with one system of record for every field',
      'Native connectors, Zapier, Make.com or custom builds',
      'Error handling, so a failed sync gets noticed',
      'Testing in a sandbox before anything goes live',
      'Documentation of every connection',
    ],
    fit: [
      'Your ERP and your CRM disagree about orders or invoices.',
      'Someone on your team re-keys the same data every week.',
      "A sync broke and nobody is sure why.",
    ],
    extra: 'Systems we connect often include NetSuite, QuickBooks, Epicor, DocuSign, Stripe, Slack, Outlook and RingCentral.',
    plan: 1,
  },
  {
    slug: 'migrations',
    name: 'Migrations',
    short: 'Salesforce to HubSpot, HubSpot to Salesforce, or off a legacy system, with nothing lost on the way.',
    h1: ['Move platforms,', 'keep your history.'],
    lede: 'Platform switches, data migrations and consolidations: Salesforce and HubSpot in either direction, or off Zoho, Marketo, Eloqua and other systems. We clean the data before it moves, not after.',
    title: 'CRM migrations: Salesforce and HubSpot | Soloex.io',
    description:
      'CRM migrations between Salesforce and HubSpot, or off Zoho, Marketo, Eloqua and other systems. Audit, mapping, clean-up, phased cutover and validation.',
    included: [
      'An audit of the source system and a full field map',
      'Data clean-up before the move',
      'Historical records carried over',
      'Automations and workflows rebuilt in the new platform',
      'Integrations re-wired to point at the new system',
      'A phased cutover plan with a rollback, then validation',
    ],
    fit: [
      "You've outgrown the tool you're on.",
      "You're consolidating systems after an acquisition.",
      "You're moving off a legacy platform before its contract renews.",
    ],
    proof: 0,
    plan: 1,
    legacyId: 'migrate',
  },
  {
    slug: 'marketing-automation',
    name: 'Marketing automation',
    short: 'Marketing Cloud Account Engagement and HubSpot campaigns that hand sales leads worth calling.',
    h1: ['Marketing that', 'feeds the pipeline.'],
    lede: 'We set up Marketing Cloud Account Engagement (formerly Pardot) and HubSpot marketing so campaigns, scoring and handoffs run on their own, and sales can see where every lead came from.',
    title: 'Marketing automation: Account Engagement and HubSpot | Soloex.io',
    description:
      'Marketing automation in Marketing Cloud Account Engagement (Pardot) and HubSpot: forms, nurture programs, lead scoring, routing and campaign reporting.',
    included: [
      'Email templates, forms and landing pages',
      'Nurture programs that run on their own',
      'Lead scoring and routing to the right rep',
      'Campaign tracking and reporting on what produced pipeline',
      'A clean sync between your marketing tool and your CRM',
      'Tidy lists, consent and opt-outs',
    ],
    fit: [
      'Sales says the leads from marketing are not ready to call.',
      "Marketing and sales don't agree on what a qualified lead is.",
      "You're paying for a marketing tool your team barely uses.",
    ],
    proof: 3,
    plan: 1,
  },
  {
    slug: 'ongoing-support',
    name: 'Ongoing support',
    short: 'A senior Salesforce and HubSpot resource when you need one, by the hour, with no minimum term.',
    h1: ['A senior admin,', 'when you need one.'],
    lede: 'Part-time alongside your team, or one-off fixes when something breaks. You get a direct line to Derek, not a ticket queue.',
    title: 'Ongoing Salesforce and HubSpot support | Soloex.io',
    description:
      'Ongoing Salesforce and HubSpot support by the hour: admin work, fixes, reports, development and second opinions. No minimum term, flat monthly retainers available.',
    included: [
      'Admin work: users, permissions, fields and page layouts',
      'Fixes to flows, workflows and automations',
      'New reports and dashboards when you need them',
      "Development when configuration isn't enough",
      'A second opinion before you build or buy',
      'Help for your own admin when the work piles up',
    ],
    fit: [
      "You don't have a full-time admin, and don't need one.",
      'Your admin needs a senior person to back them up.',
      'You need one thing fixed without starting a project.',
    ],
    plan: 2,
    legacyId: 'optimize',
  },
];
