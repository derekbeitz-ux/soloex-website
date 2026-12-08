/**
 * Geometry + state rules for the two nucleus maps, ported from the
 * spec's renderVals(). Pure functions: used at build time (initial
 * markup) and in the browser (state changes), so both render the same.
 */
import {
  CATEGORIES,
  NUCLEUS_SYSTEMS,
  NUCLEUS_CROSS_LINKS,
  NUCLEUS_HIGHLIGHT,
  ROUTES,
  type CategoryId,
} from '../data/integrations';

export interface Seg {
  left: number;
  top: number;
  width: number;
  angle: number;
}

/** A line from (x1,y1) to (x2,y2) in % of a square container. */
export function seg(x1: number, y1: number, x2: number, y2: number): Seg {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return {
    left: x1,
    top: y1,
    width: Math.hypot(dx, dy),
    angle: (Math.atan2(dy, dx) * 180) / Math.PI,
  };
}

export function segStyle(s: Seg): string {
  return `left:${r(s.left)}%;top:${r(s.top)}%;width:${r(s.width)}%;transform:rotate(${r(s.angle)}deg)`;
}

const r = (n: number) => Math.round(n * 1000) / 1000;

/* ---------------- Hero nucleus ---------------- */

export interface HeroPoint {
  name: string;
  cat: Exclude<CategoryId, 'all'>;
  i: number;
  x: number;
  y: number;
  a: number;
  outer: boolean;
}

export const HERO_POINTS: HeroPoint[] = NUCLEUS_SYSTEMS.map(([name, cat], i) => {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / NUCLEUS_SYSTEMS.length + 0.06;
  const outer = i % 2 === 1;
  const rad = outer ? 42 : 29;
  return { name, cat, i, x: 50 + rad * Math.cos(a), y: 50 + rad * Math.sin(a), a, outer };
});

/** Translate offsets (in % of the pill) so outer-ring labels sit outside the ring. */
export function pillOffset(p: HeroPoint): { tx: number; ty: number } {
  return {
    tx: -50 + (p.outer ? 38 * Math.cos(p.a) : 0),
    ty: -50 + (p.outer ? 30 * Math.sin(p.a) : 0),
  };
}

/**
 * Hero lines and pills are positioned with CSS variables so the hero can
 * spread the pills horizontally (--k > 1) on short, wide screens, where the
 * nucleus is sized by height and its column has spare width. Pill ends of a
 * line move with --k; core ends (spokes) stay on the round core. k = 1 is the
 * spec's circle.
 */
export function heroPointStyle(p: HeroPoint): string {
  return `--px:${r(p.x)};--py:${r(p.y)}`;
}

export function heroLineStyle(l: HeroLine): string {
  const { x1, y1, x2, y2, s1, s2 } = l.ends;
  return [
    `--x1:${r(x1)}`,
    `--y1:${r(y1)}`,
    `--dx:${r(x2 - x1)}`,
    `--dy:${r(y2 - y1)}`,
    `--lx:${r(s1 * (x1 - 50))}`,
    `--ex:${r(s2 * (x2 - 50) - s1 * (x1 - 50))}`,
    `--len:${r(l.seg.width)}`,
    `--ang:${r(l.seg.angle)}`,
  ].join(';');
}

export type HeroLineKind = 'ring' | 'cross' | 'spoke';
export interface HeroLine {
  kind: HeroLineKind;
  a: number;
  b: number; // -1 for spokes
  seg: Seg;
  /** Endpoints in % of the square; s = 1 if that end is a pill (stretches with --k). */
  ends: { x1: number; y1: number; x2: number; y2: number; s1: number; s2: number };
}

export const HERO_LINES: HeroLine[] = (() => {
  const P = HERO_POINTS;
  const out: HeroLine[] = [];
  P.forEach((p, i) => {
    const q = P[(i + 1) % P.length];
    out.push({ kind: 'ring', a: i, b: q.i, seg: seg(p.x, p.y, q.x, q.y), ends: { x1: p.x, y1: p.y, x2: q.x, y2: q.y, s1: 1, s2: 1 } });
  });
  NUCLEUS_CROSS_LINKS.forEach(([a, b]) => {
    const p = P[a];
    const q = P[b];
    out.push({ kind: 'cross', a, b, seg: seg(p.x, p.y, q.x, q.y), ends: { x1: p.x, y1: p.y, x2: q.x, y2: q.y, s1: 1, s2: 1 } });
  });
  P.forEach((p) => {
    const ex = 50 + 17 * Math.cos(p.a);
    const ey = 50 + 17 * Math.sin(p.a);
    out.push({ kind: 'spoke', a: p.i, b: -1, seg: seg(p.x, p.y, ex, ey), ends: { x1: p.x, y1: p.y, x2: ex, y2: ey, s1: 1, s2: 0 } });
  });
  return out;
})();

export interface LineLook {
  color: string;
  opacity: number;
  flow: boolean;
  h: number;
}

export function heroLineLook(line: Pick<HeroLine, 'kind' | 'a' | 'b'>, sel: CategoryId): LineLook {
  const P = HERO_POINTS;
  const all = sel === 'all';
  const p = P[line.a];
  if (line.kind === 'ring') {
    const q = P[line.b];
    const lit = !all && p.cat === sel && q.cat === sel;
    return { color: lit ? '#479DE7' : '#1B3A55', opacity: all ? 0.9 : lit ? 1 : 0.35, flow: false, h: 1 };
  }
  if (line.kind === 'cross') {
    const q = P[line.b];
    const lit = !all && (p.cat === sel || q.cat === sel);
    return { color: lit ? '#2E7FC2' : '#1B3A55', opacity: all ? 0.7 : lit ? 0.9 : 0.25, flow: false, h: 1 };
  }
  const lit = !all && p.cat === sel;
  const allFlow = all && p.i % 4 === 0;
  return {
    color: lit ? '#7CC4FF' : '#24425C',
    opacity: lit || allFlow ? 1 : all ? 0.8 : 0.3,
    flow: lit || allFlow,
    h: lit ? 2 : 1,
  };
}

export type PillState = 'lit' | 'dim' | 'on';
export function heroPillState(p: HeroPoint, sel: CategoryId): PillState {
  if (sel === 'all') return 'on';
  return p.cat === sel ? 'lit' : 'dim';
}
export const isHighlight = (p: HeroPoint) => p.name === NUCLEUS_HIGHLIGHT;

export function categoryIndex(cat: CategoryId): number {
  return CATEGORIES.findIndex((c) => c.id === cat);
}

/* ---------------- Build your stack ---------------- */

export interface StackNode {
  name: string;
  route: string;
  x: number;
  y: number;
}
export interface StackLine {
  seg: Seg;
  spoke: boolean;
}

export function stackLayout(stack: string[]): { nodes: StackNode[]; lines: StackLine[] } {
  const K = stack.length;
  const SP = stack.map((n, i) => {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / Math.max(K, 1) + (K > 1 ? 0.2 : 0);
    const rad = K > 9 ? (i % 2 ? 42 : 31) : 37;
    return { n, a, x: 50 + rad * Math.cos(a), y: 50 + rad * Math.sin(a) };
  });
  const lines: StackLine[] = [];
  SP.forEach((p) => {
    lines.push({ seg: seg(p.x, p.y, 50 + 15 * Math.cos(p.a), 50 + 15 * Math.sin(p.a)), spoke: true });
  });
  if (K > 2) {
    SP.forEach((p, i) => {
      const q = SP[(i + 1) % K];
      lines.push({ seg: seg(p.x, p.y, q.x, q.y), spoke: false });
    });
  }
  if (K === 2) lines.push({ seg: seg(SP[0].x, SP[0].y, SP[1].x, SP[1].y), spoke: false });
  return {
    nodes: SP.map((p) => ({ name: p.n, route: ROUTES[p.n] ?? '', x: p.x, y: p.y })),
    lines,
  };
}

export function stackLine(stack: string[]): string {
  const K = stack.length;
  if (K === 0) return 'Your stack, connected through one nucleus.';
  if (K === 1) return `${stack[0]}, wired into one source of truth.`;
  return `All ${K} of your systems connect, and through the nucleus, every one talks to the others.`;
}

export function stackCount(stack: string[]): string {
  return `${stack.length} ${stack.length === 1 ? 'system' : 'systems'}`;
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** HTML for the personal map's lines + nodes (used at build and on every change). */
export function stackMapHTML(stack: string[]): string {
  const { nodes, lines } = stackLayout(stack);
  const ls = lines
    .map((l) =>
      l.spoke
        ? `<div class="nx-line nx-flow" style="${segStyle(l.seg)};--c:#7CC4FF;--o:1;--h:2px"></div>`
        : `<div class="nx-line" style="${segStyle(l.seg)};--c:#2E7FC2;--o:0.55;--h:1px"></div>`,
    )
    .join('');
  const ns = nodes
    .map(
      (n) =>
        `<div class="sx-node" style="left:${r(n.x)}%;top:${r(n.y)}%"><div class="sx-name">${esc(n.name)}</div>${
          n.route ? `<div class="sx-route">${esc(n.route)}</div>` : ''
        }</div>`,
    )
    .join('');
  return ls + ns;
}

/* ---------------- Compact hero nucleus (phones, 1024px) ----------------
 * 12 of the 28 systems on one ring, two per category, so pill text can stay
 * at 11px+. Clockwise from top right. Positions are px offsets from the
 * centre (scaled in CSS by --u); right-side pills extend right of their
 * point and left-side pills extend left, so top/bottom neighbours can't meet.
 */
export const COMPACT_SET = [
  'NetSuite', 'QuickBooks', 'Epicor', 'NIST MEIS', 'DocuSign', 'Stripe',
  'Slack', 'Outlook', 'Pardot', 'Eventbrite', 'ZoomInfo', 'Classy',
];
const C_RX = 92;
const C_RY = 80;
const C_CORE = 43; // core radius, px
const C_YS = [-70, -42, -14, 14, 42, 70];

export interface CompactPoint { i: number; x: number; y: number; side: 1 | -1 }

export const COMPACT_POINTS: CompactPoint[] = COMPACT_SET.map((name, k) => {
  const p = HERO_POINTS.find((h) => h.name === name);
  if (!p) throw new Error(`Compact nucleus: unknown system ${name}`);
  const side: 1 | -1 = k < 6 ? 1 : -1;
  const y = side === 1 ? C_YS[k] : C_YS[11 - k];
  const x = side * C_RX * Math.sqrt(1 - (y / C_RY) ** 2);
  return { i: p.i, x, y, side };
});

export interface CompactLine { kind: 'ring' | 'spoke'; a: number; b: number; x1: number; y1: number; len: number; ang: number }

export const COMPACT_LINES: CompactLine[] = (() => {
  const P = COMPACT_POINTS;
  const line = (kind: CompactLine['kind'], a: number, b: number, x1: number, y1: number, x2: number, y2: number): CompactLine => ({
    kind, a, b, x1, y1,
    len: Math.hypot(x2 - x1, y2 - y1),
    ang: (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI,
  });
  const out: CompactLine[] = [];
  P.forEach((p, k) => {
    const q = P[(k + 1) % P.length];
    out.push(line('ring', p.i, q.i, p.x, p.y, q.x, q.y));
  });
  P.forEach((p) => {
    const t = Math.atan2(p.y, p.x);
    out.push(line('spoke', p.i, -1, p.x, p.y, C_CORE * Math.cos(t), C_CORE * Math.sin(t)));
  });
  return out;
})();

const COMPACT_BY_INDEX = new Map(COMPACT_POINTS.map((p) => [p.i, p]));

/** Extra style for a hero pill that also appears in the compact nucleus, or ''. */
export function compactPointStyle(i: number): string {
  const p = COMPACT_BY_INDEX.get(i);
  if (!p) return '';
  return `;--mx:${r(p.x)};--my:${r(p.y)};--mtx:${p.side === 1 ? '0%' : '-100%'}`;
}
export const isCompact = (i: number) => COMPACT_BY_INDEX.has(i);

export function compactLineStyle(l: CompactLine): string {
  return `--cx:${r(l.x1)};--cy:${r(l.y1)};--cl:${r(l.len)};--ca:${r(l.ang)}deg`;
}
