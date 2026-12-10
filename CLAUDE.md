# CLAUDE.md

Operating guide for AI coding assistants working in this repository. Read this end to end before editing code. The deep brand context lives in `/docs`; this file is the working rulebook.

---

## 1. Project overview

Soloex.io is a Salesforce and HubSpot consultancy for companies in CRM distress. Co-founders: Derek Beitz (technical lead) and Kristin Beitz (operations). Women-owned, WBENC certified. Mechanicsburg, PA.

This repository is the marketing website. Pages: Home, Services (a hub at `/services` plus six service pages at `/services/<slug>`), About, Process, Contact, Privacy, Terms, Health Check (`/health-check`, the free Org Diagnostic) and Pricing (`/pricing`). It is a public conversion surface; every change is reader-facing.

For the full brand brief, see `docs/01-creative-brief.md`. For homepage section structure, `docs/02-homepage-structure.md`. For the copy bank (reusable content, founder story, testimonials), `docs/03-copy-and-content-bank.md`. **Treat the docs directory as the source of truth for content.** When you change copy in a page, update the matching section in `/docs`.

---

## 2. Stack

| Component | Choice |
|---|---|
| Framework | Astro 5 (static) |
| Styling | Tailwind v4 via `@tailwindcss/vite` + design tokens in `src/styles/global.css` |
| Fonts | Newsreader Variable (serif headlines) + Inter Variable (sans body), via `@fontsource-variable` |
| Images | Astro `<Image>` and `<Picture>` from `astro:assets`. Source files in `src/assets/` so they flow through the optimizer. Never reference images from `public/` unless you explicitly want no optimization. |
| Forms | Web3Forms (access key in `src/pages/contact.astro`) |
| Analytics | Cloudflare Web Analytics (cookieless, injected automatically by Cloudflare Pages) plus Salesforce Marketing Cloud Account Engagement (Pardot), loaded by `src/components/CookieConsent.astro` only after the visitor clicks Accept in the cookie banner (choice kept in localStorage under `soloex-cookie-choice`). It sets cookies via go.soloex.io. Both are disclosed in `/privacy`. |
| Hosting | Cloudflare Pages, auto-deploy from `main` |
| Sitemap | `@astrojs/sitemap` generates at build time |

Local commands: `npm run dev` (4321), `npm run build`, `npm run preview`.

---

## 3. File organization

```
src/
  assets/        # Images that should be optimized by Astro (JPG, PNG)
  components/    # Reusable .astro components: Logo, Nav, Footer
  layouts/
    Layout.astro # Base layout: head, meta, Nav, Footer, skip-link
  pages/         # One .astro file per route
  styles/
    global.css   # Design tokens + base styles (colors, type, components)
public/          # Static files served as-is (favicon, og-default.svg, robots.txt)
docs/            # Brand + content source of truth (creative brief, copy bank)
```

Every page uses `<Layout>`. Every page has exactly one `<h1>`. Section padding and container widths come from `global.css` (`.container`, `.container-narrow`, `.container-wide`, `.section-hero`, `.section-compact`, `.section-tight`, `.section-tinted`, `.section-dark`).

---

## 4. Voice and copy rules

Sage / Guide archetype. Bold but calm. Wisdom, not hype. See `docs/01-creative-brief.md` §2 for the full voice spec.

### Rules

- **"We" throughout.** Soloex is a company, not a freelancer.
- **No hedging.** Never "we think," "we try," "we hope."
- **No hype.** Never "crush," "unlock," "game-changing," "revolutionary."
- **No sales-y urgency.** Never "limited time," "don't miss out."
- **No ALL CAPS.** Never, anywhere.
- **Exclamation points** are not default punctuation. Use sparingly (the CTA `Fix my CRM →` does not need one).
- **Use regular hyphens (-), never em dashes (—). Em dashes read as AI-generated.**
- **Never claim Soloex is Summit-tier.** We are a certified Salesforce Partner, and Derek trained at a Summit Partner. OK: "former consultant at a Summit-tier Salesforce Partner," "trained inside a Summit-tier agency before going independent," "Summit-trained." Not OK: "Summit-tier consultancy," "Summit-tier work," "Summit-tier expertise."
- **Never "5 years of experience."** Lead with "100+ projects" instead. OK: "nearly 5 years in the CRM ecosystem."
- **Scripture, doctrine, and faith-based sales framing are off-limits everywhere.** The About page may reference the founders' personal backstory (they met on a college missions trip in Africa) as the one exception. See `docs/01-creative-brief.md` §1.2 for the full policy.

### Approved alternatives to em dashes

| Instead of | Use |
|---|---|
| "the actual work — business analysis, …" | "the actual work - business analysis, …" (regular hyphen with spaces) |
| "the actual work — business analysis, …" | "the actual work: business analysis, …" (colon) |
| "the actual work — business analysis, …" | "the actual work. Business analysis, …" (sentence break) |

Prefer the sentence break when it reads natural. Use the spaced hyphen when you need the dash rhythm.

---

## 5. Design system

Colors and fonts are CSS custom properties in `src/styles/global.css`. Change one line, change the whole site.

### Palette

| Token | Hex | Use |
|---|---|---|
| `--color-ink-900` | `#051A2B` | Darkest navy. Body text, dark-section backgrounds. |
| `--color-ink-700` | `#0C5494` | Primary CTA fill, links, emphasis. |
| `--color-ink-500` | `#479DE7` | Accents, secondary callouts, logo flow lines. |
| `--color-ink-300` | `#A8D4FA` | Soft accents on dark backgrounds. |
| `--color-text-secondary` | `#4A5A6B` | Muted body text, descriptions. |
| `--color-bg-tinted` | `#F7FAFD` | Alternating section tint. |

### Type

- Headlines: `var(--font-serif)` = Newsreader Variable, weight 500, letter-spacing -0.015em.
- Body: `var(--font-sans)` = Inter Variable, weight 400 for prose, 500 for buttons and labels.
- Numeric displays: Inter (not the serif).
- Never use Tailwind font utilities when a variable exists; reach for the token.

### Background texture

`html` has an inline SVG grid at 40×40px, 0.5px navy stroke, 8% opacity. This is the signature visual anchor. Don't remove it.

### Buttons

`.btn` base, with `.btn-primary` (filled ink-700), `.btn-secondary` (outline), `.btn-light` (for dark sections). Sizes: `.btn-nav`, `.btn-large`.

### Cards and pills

`.card` for white content cards with hairline border. `.pill-dark` for the platform tags on the dark Platforms section. `.tag` for neutral pills.

### Breakpoints

Two primary breakpoints: 900px (tablet to mobile, grid collapses) and 640px (small mobile, type resizes). See the media queries at the bottom of each page's scoped style block.

---

## 6. Deployment

The site auto-deploys to Cloudflare Pages on push to `main`. Build command: `npm run build`. Output: `dist/`.

Every commit to main triggers a fresh build in ~60-90 seconds. The Cloudflare Pages project UI at dash.cloudflare.com shows build logs. If a build fails, check the log - it's almost always a missing asset or a typo in frontmatter.

Domain: `soloex.io` via Namecheap, pointed at Cloudflare nameservers. Both `soloex.io` (apex) and `www.soloex.io` are configured as custom domains on the Pages project and serve the site directly. (No `www` -> apex redirect is configured yet; both hostnames serve identical content. If canonical consolidation matters later, add a Cloudflare Page Rule: `www.soloex.io/*` -> 301 -> `https://soloex.io/$1`.)

Never commit directly from Claude to production without a clear "ship it" from Derek. Never push to main with an unconfirmed change to copy, pricing, or legal pages.

---

## 7. When you edit something

1. **Content change** (copy edit, section addition): update the matching section in `/docs` too, in the same commit. The docs are the source of truth; the page is the render of it.
2. **Design token change**: edit `src/styles/global.css` and verify every page still reads correctly. A palette or type shift affects all 7 pages.
3. **New page**: `src/pages/<name>.astro`, wrap in `<Layout title="..." description="..." active="...">`, give it a single `<h1>`, use `container-narrow` for text-heavy pages and `container` for card grids.
4. **New asset**: put optimized-eligible images in `src/assets/`, reference them with `<Image>` or `<Picture>` from `astro:assets`. Public-folder images skip the optimizer and should be a last resort.
5. **Build before you push**: run `npm run build` locally. The sitemap regenerates, Astro catches broken imports and missing images, and the optimizer reports file sizes so you can tell if a new photo is carrying too much weight.

---

## 8. Known pending items

Tracked in `TODO.md` at the project root. Keep that file current when you finish an item or add a new one.

---

## 9. Version history

### 2026-12 - Flagship homepage (branch `homepage-flagship`, preview only until Derek approves)
- Homepage rebuilt from the Concept E / Flagship spec as components in `src/components/home/`. Interactive nucleus + Build your stack share `src/data/integrations.ts` and `src/lib/nucleus.ts`.
- New navy Nav + Footer shared by every page. Every page now uses `<Layout theme="flagship">` (page color `--fx-page`, no 40px grid) with a navy hero passed into the `hero` slot. Shared inner-page classes (`.fx-page-hero`, `.fx-section`, `.fx-cta-band`, `.fx-legal`) live in `global.css`. Services, Process, Contact, Privacy and Terms were restyled with their copy unchanged.
- Hero fits above the fold at 1280x720 and up, 1024x768, 390x844 and 375x667: the nucleus is sized by viewport height. Under 640px wide and at 861-1100px it switches to a compact nucleus of up to 12 systems (`COMPACT_SETS` in `src/lib/nucleus.ts`) with 11px+ pill text. On short laptops the ring spreads horizontally (`--k`) so pills don't overlap.
- `/health-check` (added 2026-12-09): the free Org Diagnostic landing page. Its form is the homepage `Diagnostic.astro` with `withStack={false}` and its own heading/intro slots; requests carry a hidden `source` field ("Homepage" or "Health check page"). Upwork reviews now live in `src/data/testimonials.ts`.
- Selected work is an editorial list (no cards, no numbers) and Path is a diamond-marker timeline, so no two homepage sections share a layout.
- Founder portraits (homepage Company section and About): the original `derek.jpg` and `kristin.jpg`, cropped in CSS (`.fx-crop-derek`, `.fx-crop-kristin` in `global.css`) so the eyes sit on the same line and the faces match in size. Derek keeps the 4% zoom that hides the black bands in his photo. No other editing.
- Every "Free Org Diagnostic" link (nav pill, hero, footer, About and Process CTAs) points to `/health-check`. After a visitor changes Build your stack, homepage links to `/health-check` carry `?stack=A,B,C`; the form there shows it in a "Your stack" box and sends it (only names from `integrations.ts` are accepted). The /health-check form also has an "or book a 30-minute call" link and the closing line "Nothing changes in your org. Nothing to pay."
- The homepage no longer has a form: its closing band (`src/components/home/ClosingCTA.astro`, id `diagnostic`) links to `/health-check#diagnostic` (carrying the stack) and Google Calendar booking. `Diagnostic.astro` is used only on /health-check.
- Footer shows "Privacy policy updated December 9, 2026" until 2027-01-08 (see TODO.md).
- Privacy policy (2026-12-09) discloses the Account Engagement tracking script and its cookies alongside Cloudflare Web Analytics.
- `/pricing` (added 2026-12-09): three plans (free Org Diagnostic, project work from $2,500 fixed quote, ongoing support $175/hour or $150/hour for nonprofits) plus a 4-question FAQ. Prices live only in `src/data/pricing.ts`; cards render through `src/components/PricingGrid.astro`, and `PricingCards.astro section` adds the same cards with a "See full pricing" link near the bottom of /health-check and /services. The FAQ accordion is shared (`src/components/Faq.astro`) by /health-check and /pricing. Labels such as "Fixed quote" are written in sentence case and uppercased in CSS only (no ALL CAPS in copy).
- Nav (2026-12-09): Services (dropdown), Work (`/#work`), Pricing, Health Check, About, Contact, then the "Free Org Diagnostic" pill. Platform, Capabilities and Industries are no longer in the nav but stay on the homepage. The Services dropdown opens on click or hover, closes on Esc, outside click or focus leaving, and is an expandable list in the phone menu. Footer: Services column lists the six services; Company column lists Work, Pricing, Health Check, About, Contact, Process.
- Services: `src/data/services.ts` holds all six (nav, footer, hub and pages read from it). `/services` is a hub (six cards, shared pricing section, `WorkDirect.astro` closing band); `src/pages/services/[slug].astro` renders each page (hero, what's included, how it works, related case study, 3 FAQs, other services, closing band); page-specific blocks are set by `extra` in services.ts. Ongoing support shows an Upwork review (`review` in services.ts) instead of a case study. Old `/services#implement`, `#migrate`, `#optimize` anchors land on the matching hub card. Selected work projects moved to `src/data/work.ts` so service pages quote them word for word.
- Nav has a "Health Check" tab (`/health-check`), highlighted on that page and listed in the phone menu.
- Hero badge says "HubSpot Certified". The hero has no caption under the chips and no credential strip (removed 2026-12-09). The 30-second film has no page section: "Watch in 30 seconds" opens it in a `<dialog>` popup (`src/components/home/FilmModal.astro`), muted autoplay, closes on X, Esc or backdrop click.
- Sizing pass (2026-12-09): below the hero, each section is meant to fit one laptop screen (checked at 1440x900 and 1280x720). Section headlines (`.fx-h2`) are 44px max and one line at desktop widths; eyebrow labels 11px. Section padding uses `--fx-sec-pad` (scales with screen height). The launch-era `section { padding: 80px 0 }` is switched off for flagship pages (`.theme-flagship section`), so bands no longer get double padding. Known exceptions at 1280x720 only: /health-check "What the report covers", the /health-check form and the /services/integrations systems list.
- Booking (2026-12-09): every "Book a call" button and link uses `BOOKING_URL` in `src/data/pricing.ts` (Google Calendar appointment page) and opens in a new tab. No page defines its own booking URL.
- Full integration list (2026-12-09): `src/data/integrations.ts` holds 95 systems in 10 categories (`GROUPS`, `SYSTEMS`). Each system has a name, a label (the name plus the route when the route is part of the name, e.g. "NetSuite via Celigo"), an optional short name for small pills, a route and a category. Every route is confirmed (2026-12-09). The hero's "All systems" view shows all 95 at once: a constellation of three rings, one arc per category, laid out in the browser from measured label sizes (`src/lib/constellation.ts`). Pill mode where every pill fits at 11px with no overlaps above the fold; otherwise dot mode (labeled dots, only the spotlit category's names shown), which phones, 861-1100px and 1280x720 use. A 4s spotlight steps through the categories in chip order; reduced motion shows the constellation with no drift or spotlight. A chip or any system locks the orb on that category (`HERO_SETS`/`COMPACT_SETS`, name + route pills, up to 12 per ring, 6 on compact screens); "All systems" restores the constellation and restarts the spotlight. `COMMON` is no longer used by the hero (only by the static nucleus on /services/integrations). "90+ systems connected" (`SYSTEM_COUNT_LABEL`) sits under the orb (inside the chip row on short phones). Build your stack shows 8 stacked groups (Salesforce and HubSpot products left out; they stay in the orb and on /services/integrations), each with its common systems (`STACK_PICKER`) and a "+ N more" pill; selected systems always show; the map panel is sticky on desktop and fits 1440x900 with every group collapsed. The default stack is Gmail, Slack, QuickBooks, DocuSign, Mailchimp. /services/integrations lists every system in a 5-column grid; its static nucleus shows 12 common systems (8 in a phone-sized box). Known exception to the one-screen rule at 1280x720: the integrations systems list.
- Flagship tokens are the `--fx-*` custom properties in `global.css`. Newsreader italics now self-hosted (`wght-italic.css`).
- Logo mark is `src/assets/brand/soloex-mark.png` (also `public/brand/`). Favicon set, apple-touch icon and `og-flagship.png` generated from it and from the hero.

### 2026-04-23 - Launch (v1.0)
Live on `https://soloex.io`. Stack as described above. Shipped with:

- Homepage, Services, About, Process, Contact, Privacy, Terms (7 pages)
- Real headshots for Derek and Kristin, family photo on About (Astro optimized, AVIF/WebP, responsive srcset)
- Four real project highlights in a 2x2 grid on the homepage
- Three verified Upwork 5-star reviews rendered as initials + role (full names pending reviewer permission)
- Web3Forms-powered contact form routing to `derek.beitz@soloex.io` with dynamic email subject per submitter and inline thank-you panel
- Cloudflare Pages auto-deploy from `main`
- `@astrojs/sitemap`, `robots.txt`, OG image, SEO meta on every page
- Em-dash ban enforced across all rendered copy (typographic: regular hyphens only)
- About page prose includes the founders' personal backstory; A1 "no public faith references" rule retired in favor of a narrower rule documented in `docs/01-creative-brief.md` §1.2

### Launch-day deliberate exclusions
- Client logo carousel (homepage Section 4) - will rebuild as a component when real logos + permission land
- Full-name testimonial attribution - shipped with initials pending reviewer permission
- Cloudflare Web Analytics beacon - snippet staged in `src/layouts/Layout.astro`, token pending
- WBENC and Salesforce Partner badge graphics - footer uses text pills until SVGs are in hand
