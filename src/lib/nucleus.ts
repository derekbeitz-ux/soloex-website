/**
 * Geometry + state rules for the two nucleus maps. Pure functions: used at
 * build time (initial markup) and in the browser (state changes), so both
 * render the same.
 *
 * Hero, "All systems": every system at once in a constellation laid out in
 * the browser from measured label sizes (src/lib/constellation.ts).
 * Hero, locked on a category: that category's systems as full pills with
 * routes, one ring at a time (HERO_SETS, up to HERO_RING_MAX per ring; phones
 * and 861-1100px use COMPACT_SETS). HERO_SET_CAT / COMPACT_SET_CAT say which
 * category each ring shows. Each ring has its own mesh and spokes.
 */
import {
  CATEGORIES,
  COMMON,
  NUCLEUS_HIGHLIGHT,
  ROUTES,
  SYSTEMS,
  SYSTEM_BY_NAME,
  type CategoryId,
  type System,
  type SystemCat,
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

const byCats = (cats: SystemCat[]) => SYSTEMS.filter((s) => cats.includes(s.cat));

/* ---------------- Hero sets ---------------- */

/** Categories in chip order (the "All systems" cycle order). */
export const CYCLE_CATS: SystemCat[] = CATEGORIES.filter((c) => c.id !== 'all').map((c) => c.id as SystemCat);

/** Split a list into the fewest even chunks of at most `max`. */
function chunk<T>(list: T[], max: number): T[][] {
  const n = Math.max(1, Math.ceil(list.length / max));
  const size = Math.ceil(list.length / n);
  return Array.from({ length: n }, (_, k) => list.slice(k * size, (k + 1) * size));
}
function buildSets(max: number): [System[][], SystemCat[]] {
  const sets: System[][] = [];
  const cats: SystemCat[] = [];
  for (const c of CYCLE_CATS) {
    for (const part of chunk(byCats([c]), max)) {
      sets.push(part);
      cats.push(c);
    }
  }
  return [sets, cats];
}

/** Locked view (a category chip or pill): that category's rings, name + route on each pill. */
export const HERO_RING_MAX = 12;
export const COMPACT_RING_MAX = 6;
export const [HERO_SETS, HERO_SET_CAT] = buildSets(HERO_RING_MAX);

export interface HeroPoint {
  sys: System;
  /** Index within its set. */
  i: number;
  x: number;
  y: number;
  a: number;
  outer: boolean;
}

/**
 * Points for one set: alternating inner/outer ring. The longest labels go
 * on the outer ring, where pills sit outside the circle and have room.
 */
export function heroPoints(set: System[]): HeroPoint[] {
  const n = set.length;
  // With an odd count, two inner slots end up next to each other. Start the
  // ring so that pair sits at the left side, where there is vertical room.
  const a0 = n % 2 === 1 ? Math.PI + Math.PI / n : -Math.PI / 2 + 0.06;
  const slots = Array.from({ length: n }, (_, i) => ({ i, a: a0 + (i * 2 * Math.PI) / n, outer: i % 2 === 1 }));
  // Longest labels on the outer ring; within each ring, the longest labels
  // take the slots nearest the top and bottom, where there is the most
  // horizontal room (pills at the far left and right run toward the edge
  // of the screen or into the core).
  // Locked pills show the name over the route, so the longer of the two decides.
  const len = (x: System) => Math.max(x.name.length, x.route.length);
  const byLen = [...set].sort((a, b) => len(b) - len(a));
  const outerSlots = slots.filter((x) => x.outer).sort((a, b) => Math.abs(Math.cos(a.a)) - Math.abs(Math.cos(b.a)));
  const innerSlots = slots.filter((x) => !x.outer).sort((a, b) => Math.abs(Math.cos(a.a)) - Math.abs(Math.cos(b.a)));
  const assigned: System[] = new Array(n);
  outerSlots.forEach((slot, k) => (assigned[slot.i] = byLen[k]));
  innerSlots.forEach((slot, k) => (assigned[slot.i] = byLen[outerSlots.length + k]));
  return slots.map(({ i, a, outer }) => {
    const rad = outer ? 43 : 28.5;
    return { sys: assigned[i], i, x: 50 + rad * Math.cos(a), y: 50 + rad * Math.sin(a), a, outer };
  });
}

/** Translate offsets (in % of the pill) so outer-ring labels sit outside the ring. */
export function pillOffset(p: HeroPoint): { tx: number; ty: number } {
  return {
    // Outer pills sit outside the ring; inner pills lean outward too so
    // the ones at the sides clear the core.
    tx: -50 + (p.outer ? 26 : 34) * Math.cos(p.a),
    ty: -50 + (p.outer ? 55 : 0) * Math.sin(p.a),
  };
}

/**
 * Hero lines and pills are positioned with CSS variables so the hero can
 * spread the pills horizontally (--k > 1) on short, wide screens. Pill ends
 * of a line move with --k; core ends (spokes) stay on the round core.
 */
export function heroPointStyle(p: HeroPoint): string {
  return `--px:${r(p.x)};--py:${r(p.y)}`;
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

export function heroLines(P: HeroPoint[]): HeroLine[] {
  const out: HeroLine[] = [];
  const n = P.length;
  const line = (kind: HeroLineKind, p: HeroPoint, q: HeroPoint): HeroLine => ({
    kind, a: p.i, b: q.i, seg: seg(p.x, p.y, q.x, q.y), ends: { x1: p.x, y1: p.y, x2: q.x, y2: q.y, s1: 1, s2: 1 },
  });
  P.forEach((p, i) => out.push(line('ring', p, P[(i + 1) % n])));
  // Mesh: every fourth point reaches three places round, like the original spec.
  P.forEach((p, i) => { if (i % 4 === 0) out.push(line('cross', p, P[(i + 3) % n])); });
  P.forEach((p, i) => { if (i % 4 === 2) out.push(line('cross', p, P[(i + 5) % n])); });
  P.forEach((p) => {
    const ex = 50 + 17 * Math.cos(p.a);
    const ey = 50 + 17 * Math.sin(p.a);
    out.push({ kind: 'spoke', a: p.i, b: -1, seg: seg(p.x, p.y, ex, ey), ends: { x1: p.x, y1: p.y, x2: ex, y2: ey, s1: 1, s2: 0 } });
  });
  return out;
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

export interface LineLook {
  color: string;
  opacity: number;
  flow: boolean;
  h: number;
}

/** Look of a line given the category of each end (cb = null for spokes). */
export function lineLook(kind: HeroLineKind, ca: SystemCat, cb: SystemCat | null, i: number, sel: CategoryId): LineLook {
  const all = sel === 'all';
  if (kind === 'ring') {
    const lit = !all && ca === sel && cb === sel;
    return { color: lit ? '#479DE7' : '#1B3A55', opacity: all ? 0.9 : lit ? 1 : 0.35, flow: false, h: 1 };
  }
  if (kind === 'cross') {
    const lit = !all && (ca === sel || cb === sel);
    return { color: lit ? '#2E7FC2' : '#1B3A55', opacity: all ? 0.7 : lit ? 0.9 : 0.25, flow: false, h: 1 };
  }
  const lit = !all && ca === sel;
  const allFlow = all && i % 4 === 0;
  return {
    color: lit ? '#7CC4FF' : '#24425C',
    opacity: lit || allFlow ? 1 : all ? 0.8 : 0.3,
    flow: lit || allFlow,
    h: lit ? 2 : 1,
  };
}

export type PillState = 'lit' | 'dim' | 'on';
export function pillState(cat: SystemCat, sel: CategoryId): PillState {
  if (sel === 'all') return 'on';
  return cat === sel ? 'lit' : 'dim';
}
export const isHighlight = (s: System) => s.name === NUCLEUS_HIGHLIGHT;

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


/* ---------------- Compact hero nucleus (phones, 861-1100px) ----------------
 * Up to 12 systems on one ring, cycling like the desktop sets. Positions are
 * px offsets from the centre (scaled in CSS by --u). Right-side pills extend
 * right of their point and left-side pills extend left. The top and bottom
 * rows sit closest to the centre line and have the most room, so they get
 * the longest labels.
 */
const C_RX = 76;
const C_RY = 80;
const C_CORE = 43; // core radius, px

/** Compact sets: each category in rings of at most COMPACT_RING_MAX. */
export const [COMPACT_SETS, COMPACT_SET_CAT] = buildSets(COMPACT_RING_MAX);

export interface CompactPoint { sys: System; i: number; x: number; y: number; side: 1 | -1 }

export function compactPoints(set: System[]): CompactPoint[] {
  const n = set.length;
  const right = Math.ceil(n / 2);
  const left = n - right;
  const ys = (m: number) => (m <= 1 ? [0] : Array.from({ length: m }, (_, j) => -64 + (j * 128) / (m - 1)));
  // Slots clockwise: right side top to bottom, then left side bottom to top.
  const slots: { y: number; side: 1 | -1 }[] = [
    ...ys(right).map((y) => ({ y, side: 1 as const })),
    ...ys(left).reverse().map((y) => ({ y, side: -1 as const })),
  ];
  // Roomiest slots (largest |y|) get the longest labels.
  const slotOrder = slots.map((s, k) => k).sort((a, b) => Math.abs(slots[b].y) - Math.abs(slots[a].y));
  const len = (x: System) => Math.max(x.short.length, x.route.length);
  const byLen = [...set].sort((a, b) => len(b) - len(a));
  const assigned: System[] = new Array(n);
  slotOrder.forEach((slot, k) => (assigned[slot] = byLen[k]));
  return slots.map((s, k) => ({
    sys: assigned[k],
    i: k,
    y: s.y,
    side: s.side,
    x: s.side * C_RX * Math.sqrt(Math.max(0, 1 - (s.y / C_RY) ** 2)),
  }));
}

export interface CompactLine { kind: 'ring' | 'spoke'; a: number; b: number; x1: number; y1: number; len: number; ang: number }

export function compactLines(P: CompactPoint[]): CompactLine[] {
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
}

export function compactPointStyle(p: CompactPoint): string {
  return `--mx:${r(p.x)};--my:${r(p.y)};--mtx:${p.side === 1 ? '0%' : '-100%'}`;
}

export function compactLineStyle(l: CompactLine): string {
  return `--cx:${r(l.x1)};--cy:${r(l.y1)};--cl:${r(l.len)};--ca:${r(l.ang)}deg`;
}

/** The 12 systems on the small static nucleus (/services/integrations). */
export const STATIC_SET = COMMON.slice(0, 12);
