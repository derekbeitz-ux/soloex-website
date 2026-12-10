/**
 * Hero "All systems" constellation: every system at once, laid out in the
 * browser from measured label sizes, so it adapts to any screen.
 *
 * Three concentric (elliptical) rings around the nucleus. Each category gets
 * its own arc, in chip order clockwise from the top, sized by how much label
 * width it holds.
 *
 * - Pill mode: every system is a small readable pill. Targets on the three
 *   rings are relaxed until no two pills overlap, none touches the core and
 *   all stay inside the free area around the orb (above the fold). If that
 *   can't be done at 11px (short laptop screens), the caller uses dot mode.
 * - Dot mode (phones, 861-1100px, and any screen where pills don't fit):
 *   every system is a dot on the rings. Each category's labels get positions
 *   that don't overlap each other, so the spotlit category can show its names.
 */
import type { SystemCat } from '../data/integrations';

export interface Box { left: number; top: number; right: number; bottom: number }
export interface Node {
  cat: SystemCat;
  w: number; // label (pill) size, px
  h: number;
  x: number; // centre, px, in the orb's own coordinates
  y: number;
  ring: number;
  ang: number;
  lx: number; // dot mode: label centre offset from the dot
  ly: number;
}
export interface Layout { ok: boolean; nodes: Node[] }

const GAP = 4; // px between pills

/** Angular arc per category, in chip order clockwise from the top. */
function arcs(nodes: Node[], order: SystemCat[], weight: (n: Node) => number) {
  const tot = nodes.reduce((s, n) => s + weight(n), 0);
  const res = new Map<SystemCat, [number, number]>();
  let a = -Math.PI / 2;
  for (const c of order) {
    const wsum = nodes.filter((n) => n.cat === c).reduce((s, n) => s + weight(n), 0);
    const span = (wsum / tot) * Math.PI * 2;
    res.set(c, [a, a + span]);
    a += span;
  }
  return res;
}

/** Spread each category over its arc on three rings; returns target angles. */
function seed(nodes: Node[], order: SystemCat[], weight: (n: Node) => number, byWidth: boolean) {
  const A = arcs(nodes, order, weight);
  for (const c of order) {
    const [a0, a1] = A.get(c)!;
    const group = nodes.filter((n) => n.cat === c);
    // Pills: widest third on the outer ring (most room), narrowest inside.
    const ranked = byWidth ? [...group].sort((p, q) => q.w - p.w) : group;
    const per = Math.ceil(ranked.length / 3);
    ranked.forEach((n, k) => (n.ring = byWidth ? 2 - Math.min(2, Math.floor(k / per)) : k % 3));
    for (const ring of [0, 1, 2]) {
      const on = group.filter((n) => n.ring === ring);
      const pad = (a1 - a0) * 0.04;
      on.forEach((n, k) => {
        const t = (k + 0.5 + (ring === 1 ? 0.25 : ring === 2 ? -0.25 : 0)) / on.length;
        n.ang = a0 + pad + Math.min(1, Math.max(0, t)) * (a1 - a0 - 2 * pad);
      });
    }
  }
}

const overlap = (a: Node, b: Node, m: number) =>
  Math.abs(a.x - b.x) < (a.w + b.w) / 2 + m && Math.abs(a.y - b.y) < (a.h + b.h) / 2 + m;

/** Distance from (cx,cy) to the nearest point of a node's box. */
function boxDist(n: Node, cx: number, cy: number) {
  const qx = Math.min(Math.max(cx, n.x - n.w / 2), n.x + n.w / 2);
  const qy = Math.min(Math.max(cy, n.y - n.h / 2), n.y + n.h / 2);
  return Math.hypot(qx - cx, qy - cy);
}

export function layoutPills(nodes: Node[], order: SystemCat[], cx: number, cy: number, coreR: number, box: Box): Layout {
  seed(nodes, order, (n) => n.w + 10, true);
  const maxW = Math.max(...nodes.map((n) => n.w));
  const R = rings(cx, cy, box, [coreR + 46, coreR + 14], [maxW / 3, 12]);
  const pt = nodes.map((n) => ringXY(R[n.ring], n.ang));
  const tx = pt.map(([x]) => cx + x);
  const ty = pt.map(([, y]) => cy + y);
  nodes.forEach((n, i) => {
    n.x = tx[i];
    n.y = ty[i];
  });

  const clamp = (n: Node) => {
    n.x = Math.min(Math.max(n.x, box.left + n.w / 2), box.right - n.w / 2);
    n.y = Math.min(Math.max(n.y, box.top + n.h / 2), box.bottom - n.h / 2);
  };
  const N = nodes.length;
  for (let it = 0; it < 700; it++) {
    const pull = it < 500 ? 0.06 : 0;
    for (let i = 0; i < N; i++) {
      const n = nodes[i];
      n.x += (tx[i] - n.x) * pull;
      n.y += (ty[i] - n.y) * pull;
    }
    for (let i = 0; i < N; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < N; j++) {
        const b = nodes[j];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const ox = (a.w + b.w) / 2 + GAP - Math.abs(dx);
        const oy = (a.h + b.h) / 2 + GAP - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy) {
          const s = (dx >= 0 ? 1 : -1) * ox * 0.5;
          a.x -= s;
          b.x += s;
        } else {
          const s = (dy >= 0 ? 1 : -1) * oy * 0.5;
          a.y -= s;
          b.y += s;
        }
      }
    }
    for (const n of nodes) {
      const d = boxDist(n, cx, cy);
      if (d < coreR + GAP) {
        const vx = n.x - cx;
        const vy = n.y - cy;
        const len = Math.hypot(vx, vy) || 1;
        const push = coreR + GAP - d + 0.5;
        n.x += (vx / len) * push;
        n.y += (vy / len) * push;
      }
      clamp(n);
    }
  }
  for (const n of nodes) n.ang = Math.atan2(n.y - cy, n.x - cx);
  return { ok: valid(nodes, cx, cy, coreR, box), nodes };
}

function valid(nodes: Node[], cx: number, cy: number, coreR: number, box: Box) {
  for (let i = 0; i < nodes.length; i++) {
    const a = nodes[i];
    if (a.x - a.w / 2 < box.left - 0.5 || a.x + a.w / 2 > box.right + 0.5) return false;
    if (a.y - a.h / 2 < box.top - 0.5 || a.y + a.h / 2 > box.bottom + 0.5) return false;
    if (boxDist(a, cx, cy) < coreR) return false;
    for (let j = i + 1; j < nodes.length; j++) if (overlap(a, nodes[j], 1)) return false;
  }
  return true;
}

export const DOT = 7;

/** Ring with its own extent to each side (the free area is rarely centred on the core). */
interface Ring { l: number; r: number; u: number; d: number }
const ringXY = (k: Ring, t: number) => {
  const c = Math.cos(t);
  const s = Math.sin(t);
  return [(c < 0 ? k.l : k.r) * c, (s < 0 ? k.u : k.d) * s];
};
/** Three rings between an inner ring hugging the core and an outer one at the edges. */
function rings(cx: number, cy: number, box: Box, inner: [number, number], edge: [number, number]): Ring[] {
  const outer = { l: cx - box.left - edge[0], r: box.right - cx - edge[0], u: cy - box.top - edge[1], d: box.bottom - cy - edge[1] };
  const inn = { l: inner[0], r: inner[0], u: inner[1], d: inner[1] };
  const mid = { l: (inn.l + outer.l) / 2, r: (inn.r + outer.r) / 2, u: (inn.u + outer.u) / 2, d: (inn.d + outer.d) / 2 };
  return [inn, mid, outer];
}

/** Point at fraction f (0..1, clockwise from the top) of a ring's perimeter. */
function ellipseAt(k0: Ring) {
  const N = 720;
  const cum = [0];
  const ring = k0;
  let px = 0;
  let py = -ring.u;
  for (let k = 1; k <= N; k++) {
    const t = -Math.PI / 2 + (k / N) * Math.PI * 2;
    const [x, y] = ringXY(ring, t);
    cum.push(cum[k - 1] + Math.hypot(x - px, y - py));
    px = x;
    py = y;
  }
  const total = cum[N];
  return (f: number) => {
    const target = (((f % 1) + 1) % 1) * total;
    let lo = 0;
    let hi = N;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (cum[mid] < target) lo = mid;
      else hi = mid;
    }
    return ringXY(ring, -Math.PI / 2 + (lo / N) * Math.PI * 2);
  };
}

export function layoutDots(nodes: Node[], order: SystemCat[], cx: number, cy: number, coreR: number, box: Box): Layout {
  const R = rings(cx, cy, box, [coreR + 14, coreR + 8], [6, 6]);
  const at = R.map(ellipseAt);
  // Each category gets a share of the perimeter by count; within it, systems
  // alternate rings and are spaced evenly by distance along the ring, so the
  // dots don't bunch where the ellipse is flat.
  let f0 = 0;
  for (const c of order) {
    const group = nodes.filter((n) => n.cat === c);
    const span = group.length / nodes.length;
    group.forEach((n, k) => (n.ring = k % 3));
    for (const ring of [0, 1, 2]) {
      const on = group.filter((n) => n.ring === ring);
      on.forEach((n, k) => {
        const f = f0 + ((k + 0.5 + (ring - 1) * 0.2) / on.length) * span;
        const [x, y] = at[ring](f);
        n.x = cx + x;
        n.y = cy + y;
        n.ang = Math.atan2(y, x);
      });
    }
    f0 += span;
  }
  // Labels: per category, greedy placement so that category's names never
  // overlap each other, the core or the edges.
  let ok = true;
  for (const c of order) {
    const group = nodes.filter((n) => n.cat === c);
    const placed: Box[] = [];
    // Widest labels first: greedy placement packs better that way.
    for (const n of [...group].sort((p, q) => q.w - p.w)) {
      const out = Math.atan2(n.y - cy, n.x - cx);
      const dirs = Array.from({ length: 24 }, (_, k) => (k * Math.PI) / 12).sort(
        (p, q) => angDist(p, out) - angDist(q, out),
      );
      const score = (x: number, y: number) => {
        const b = { left: x - n.w / 2, right: x + n.w / 2, top: y - n.h / 2, bottom: y + n.h / 2 };
        let bad = 0;
        if (b.left < box.left || b.right > box.right || b.top < box.top || b.bottom > box.bottom) bad += 1000;
        const qx = Math.min(Math.max(cx, b.left), b.right);
        const qy = Math.min(Math.max(cy, b.top), b.bottom);
        if (Math.hypot(qx - cx, qy - cy) < coreR + 2) bad += 1000;
        for (const p of placed) {
          const ox = Math.min(b.right, p.right) - Math.max(b.left, p.left) + 2;
          const oy = Math.min(b.bottom, p.bottom) - Math.max(b.top, p.top) + 2;
          if (ox > 0 && oy > 0) bad += ox * oy;
        }
        // Prefer not to sit on this category's own dots.
        for (const m of group) if (m !== n && m.x > b.left - 4 && m.x < b.right + 4 && m.y > b.top - 4 && m.y < b.bottom + 4) bad += 5;
        return bad;
      };
      let best: { x: number; y: number; bad: number } | null = null;
      search: for (const r of [5, 14, 24, 34, 46, 60, 76, 94, 115, 140]) {
        for (const d of dirs) {
          const ext = (Math.abs(Math.cos(d)) * n.w) / 2 + (Math.abs(Math.sin(d)) * n.h) / 2;
          const x = n.x + Math.cos(d) * (r + ext);
          const y = n.y + Math.sin(d) * (r + ext);
          const bad = score(x, y);
          if (!best || bad < best.bad) best = { x, y, bad };
          if (bad === 0) break search;
        }
      }
      // Nothing clear near the dot: take the nearest clear spot anywhere.
      if (best!.bad >= 5) {
        let key = Infinity;
        for (let y = box.top + n.h / 2; y <= box.bottom - n.h / 2; y += 3) {
          for (let x = box.left + n.w / 2; x <= box.right - n.w / 2; x += 4) {
            const bad = score(x, y);
            const k = (bad >= 5 ? 1e6 + bad : bad * 40) + Math.hypot(x - n.x, y - n.y);
            if (k < key) {
              key = k;
              if (bad < best!.bad || bad < 5) best = { x, y, bad };
            }
          }
        }
      }
      n.lx = best!.x - n.x;
      n.ly = best!.y - n.y;
      if (best!.bad >= 9) ok = false;
      placed.push({ left: best!.x - n.w / 2, right: best!.x + n.w / 2, top: best!.y - n.h / 2, bottom: best!.y + n.h / 2 });
    }
  }
  return { ok, nodes };
}

const angDist = (a: number, b: number) => {
  const d = Math.abs(a - b) % (Math.PI * 2);
  return d > Math.PI ? Math.PI * 2 - d : d;
};
