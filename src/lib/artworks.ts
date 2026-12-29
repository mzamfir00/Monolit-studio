// Engraved artworks of Maison Burin: original line drawings generated as polylines in millimetres. Each one is a
// function of the image field, so the same work fits any arrangement of plates, and always comes out identical
// (seeded noise, no randomness). A diamond tip draws single lines, so there are no fills and no line weights.
//
// This module is server-side only in practice (the drawings weigh tens of KB): the storefront shows them through
// /arta/[file] (src/lib/artwork-url.ts) and the workshop gets them cut per plate from the admin.

import type { ArtworkKey, SAMPLE_ARTWORK } from "./artwork-url";

export type Point = [x: number, y: number];
export type Polyline = Point[];

export interface Frame {
  x: number;
  y: number;
  w: number;
  h: number;
}

// ── Deterministic noise ─────────────────────────────────────────────────────────────────────────

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(ix: number, iy: number, seed: number) {
  let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 982451653);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Value noise in 0…1. */
function noise(x: number, y: number, seed: number) {
  const [ix, iy] = [Math.floor(x), Math.floor(y)];
  const [fx, fy] = [smooth(x - ix), smooth(y - iy)];
  return mix(
    mix(hash(ix, iy, seed), hash(ix + 1, iy, seed), fx),
    mix(hash(ix, iy + 1, seed), hash(ix + 1, iy + 1, seed), fx),
    fy,
  );
}

function fbm(x: number, y: number, seed: number, octaves: number) {
  let [sum, amplitude, total] = [0, 1, 0];
  for (let i = 0; i < octaves; i++) {
    sum += amplitude * noise(x * 2 ** i, y * 2 ** i, seed + i * 17);
    total += amplitude;
    amplitude *= 0.5;
  }
  return sum / total;
}

// ── Geometry ────────────────────────────────────────────────────────────────────────────────────

/** Cuts polylines to a rectangle exactly (Liang–Barsky), splitting them where they leave it. */
export function clipLines(lines: Polyline[], frame: Frame): Polyline[] {
  const [x0, y0, x1, y1] = [frame.x, frame.y, frame.x + frame.w, frame.y + frame.h];
  const out: Polyline[] = [];
  for (const line of lines) {
    let current: Polyline = [];
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      const [dx, dy] = [bx - ax, by - ay];
      let [t0, t1] = [0, 1];
      let visible = true;
      for (const [p, q] of [
        [-dx, ax - x0],
        [dx, x1 - ax],
        [-dy, ay - y0],
        [dy, y1 - ay],
      ]) {
        if (p === 0) {
          if (q < 0) visible = false;
        } else {
          const r = q / p;
          if (p < 0) t0 = Math.max(t0, r);
          else t1 = Math.min(t1, r);
        }
      }
      if (!visible || t0 > t1) {
        if (current.length > 1) out.push(current);
        current = [];
        continue;
      }
      if (t0 > 0 || current.length === 0) {
        if (current.length > 1) out.push(current);
        current = [[ax + t0 * dx, ay + t0 * dy]];
      }
      current.push([ax + t1 * dx, ay + t1 * dy]);
      if (t1 < 1) {
        out.push(current);
        current = [];
      }
    }
    if (current.length > 1) out.push(current);
  }
  return out;
}

/** Douglas–Peucker: drops points that move the line by less than `tolerance` mm. */
function simplify(line: Polyline, tolerance: number): Polyline {
  if (line.length < 3) return line;
  const keep = new Uint8Array(line.length);
  keep[0] = keep[line.length - 1] = 1;
  const stack: Array<[number, number]> = [[0, line.length - 1]];
  while (stack.length > 0) {
    const [from, to] = stack.pop()!;
    const [ax, ay] = line[from];
    const [dx, dy] = [line[to][0] - ax, line[to][1] - ay];
    const length = Math.hypot(dx, dy);
    let [worst, at] = [0, -1];
    for (let i = from + 1; i < to; i++) {
      const [px, py] = [line[i][0] - ax, line[i][1] - ay];
      const distance = length < 1e-9 ? Math.hypot(px, py) : Math.abs(px * dy - py * dx) / length;
      if (distance > worst) [worst, at] = [distance, i];
    }
    if (worst > tolerance) {
      keep[at] = 1;
      stack.push([from, at], [at, to]);
    }
  }
  return line.filter((_, i) => keep[i]);
}

/** Splits a sampled curve into the runs where `visible` holds. */
function runs(points: Polyline, visible: (point: Point, index: number) => boolean): Polyline[] {
  const out: Polyline[] = [];
  let current: Polyline = [];
  points.forEach((point, index) => {
    if (visible(point, index)) current.push(point);
    else {
      if (current.length > 1) out.push(current);
      current = [];
    }
  });
  if (current.length > 1) out.push(current);
  return out;
}

const arc = (cx: number, cy: number, r: number, from: number, to: number, step = 1.2): Polyline => {
  const n = Math.max(8, Math.ceil((Math.abs(to - from) * r) / step));
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
};

const TAU = Math.PI * 2;

// ── The works ───────────────────────────────────────────────────────────────────────────────────

/**
 * Mountain ranges, front to back with a floating horizon. Every peak has a broken arête running down towards the
 * viewer: the face to the right of it lies in shadow and is hatched, the left face stays bare metal.
 */
function creste(w: number, h: number): Polyline[] {
  const lines: Polyline[] = [];
  const step = 0.7;
  const count = Math.floor(w / step) + 2;
  const horizon = new Float64Array(count).fill(h + 1);
  const at = (x: number) => clamp(Math.round(x / step), 0, count - 1);
  const layers = 4;
  for (let layer = 0; layer < layers; layer++) {
    const depth = layer / (layers - 1); // 0 = foreground
    const random = mulberry(310 + layer * 29);
    const base = mix(h * 1.12, h * 0.74, depth);
    const width = mix(h * 0.86, h * 0.5, depth);
    const peaks: Array<{ x: number; y: number; left: number; right: number }> = [];
    for (let x = -width * 0.3 * random(); x < w + width * 0.4; x += width * (0.42 + random() * 0.5)) {
      const tall = mix(h * 0.42, h * 0.52, depth) * (0.58 + random() * 0.5);
      peaks.push({ x, y: base - tall, left: width * (0.62 + random() * 0.3), right: width * (0.55 + random() * 0.3) });
    }
    const crag = (x: number, share: number) =>
      (fbm(x / 7.5 + layer * 5, layer * 2.3, 200 + layer, 4) - 0.5) * h * 0.075 * (0.35 + 0.65 * share);
    const ridge = Array.from({ length: count }, (_, i) => {
      const x = i * step;
      let y = base;
      for (const peak of peaks) {
        const run = Math.abs(x - peak.x) / (x < peak.x ? peak.left : peak.right);
        if (run < 1) y = Math.min(y, mix(peak.y, base, Math.pow(run, 0.88)));
      }
      return y + crag(x, clamp((base - y) / (h * 0.4), 0, 1));
    });
    const shown = ([x, y]: Point) => y < horizon[at(x)] && y >= ridge[at(x)] - 0.02;
    lines.push(
      ...runs(
        ridge.map((y, i): Point => [i * step, y]),
        shown,
      ),
    );
    for (const [index, peak] of peaks.entries()) {
      const top = ridge[at(peak.x)];
      const drop = base - top;
      // The arête zig-zags from the summit; the shadow hangs from the ridge line down to it.
      const arete = Array.from({ length: 60 }, (_, i): Point => {
        const t = i / 59;
        const zig = (fbm(t * 6.5 + index * 9, layer * 4, 260 + layer, 3) - 0.5) * drop * 0.42 * Math.sqrt(t);
        return [peak.x + drop * 0.05 * t + zig, top + drop * 0.98 * t];
      });
      lines.push(...runs(arete.slice(1), shown));
      const gap = mix(1.55, 1.95, depth);
      for (let y = top + gap; y < base; y += gap) {
        const t = clamp((y - top) / (drop * 0.98), 0, 1);
        const [ax] = arete[Math.round(t * 59)];
        // Each stroke leaves the arête and falls away to the right, ending where the snow takes over.
        const reach = peak.right * t * (0.34 + 0.6 * noise(y / 8, index * 3 + layer * 11, 280));
        const stroke = Array.from({ length: 16 }, (_, i): Point => {
          const u = i / 15;
          return [ax + reach * u, y + reach * u * mix(0.95, 0.75, depth)];
        });
        lines.push(...runs(stroke, shown));
      }
    }
    for (let i = 0; i < count; i++) horizon[i] = Math.min(horizon[i], ridge[i]);
  }
  const [sx, sy, r] = [w * 0.7, h * 0.27, Math.min(h * 0.16, w * 0.12)];
  const above = ([x, y]: Point) => y < horizon[at(x)] - 0.4;
  for (let ring = r; ring > r * 0.86; ring -= 1.5) lines.push(...runs(arc(sx, sy, ring, 0, TAU, 0.8), above));
  for (let y = h * 0.09, k = 0; y < h * 0.62; y += h * 0.042, k++) {
    const sky = Array.from({ length: count }, (_, i): Point => [i * step, y + (fbm((i * step) / 60, k, 14, 2) - 0.5) * 3]);
    lines.push(
      ...runs(
        sky,
        (point) => above(point) && Math.hypot(point[0] - sx, point[1] - sy) > r + 2 && noise(point[0] / 34, k * 1.9, 66) > 0.6,
      ),
    );
  }
  return lines;
}

/** Marching squares over a height field, chained into continuous contour lines. */
function contours(w: number, h: number, cell: number, field: (x: number, y: number) => number, levels: number[]): Polyline[] {
  const [nx, ny] = [Math.ceil(w / cell), Math.ceil(h / cell)];
  const [cw, ch] = [w / nx, h / ny];
  const grid = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => field(i * cw, j * ch)));
  const out: Polyline[] = [];
  for (const level of levels) {
    const next = new Map<string, Point[]>();
    const segments: Array<[Point, Point]> = [];
    const key = (p: Point) => `${p[0].toFixed(3)},${p[1].toFixed(3)}`;
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const [a, b, c, d] = [grid[j][i], grid[j][i + 1], grid[j + 1][i + 1], grid[j + 1][i]];
        const [x, y] = [i * cw, j * ch];
        const top: Point = [x + (cw * (level - a)) / (b - a), y];
        const right: Point = [x + cw, y + (ch * (level - b)) / (c - b)];
        const bottom: Point = [x + (cw * (level - d)) / (c - d), y + ch];
        const left: Point = [x, y + (ch * (level - a)) / (d - a)];
        const code = (a > level ? 8 : 0) | (b > level ? 4 : 0) | (c > level ? 2 : 0) | (d > level ? 1 : 0);
        const add = (p: Point, q: Point) => segments.push([p, q]);
        if (code === 1 || code === 14) add(left, bottom);
        else if (code === 2 || code === 13) add(bottom, right);
        else if (code === 3 || code === 12) add(left, right);
        else if (code === 4 || code === 11) add(top, right);
        else if (code === 6 || code === 9) add(top, bottom);
        else if (code === 7 || code === 8) add(left, top);
        else if (code === 5) {
          add(left, top);
          add(bottom, right);
        } else if (code === 10) {
          add(top, right);
          add(left, bottom);
        }
      }
    }
    for (const [p, q] of segments) {
      for (const [from, to] of [
        [p, q],
        [q, p],
      ]) {
        const list = next.get(key(from));
        if (list) list.push(to);
        else next.set(key(from), [to]);
      }
    }
    const take = (point: Point): Point | undefined => {
      const list = next.get(key(point));
      const to = list?.pop();
      if (!to) return undefined;
      const back = next.get(key(to));
      const at = back?.findIndex((candidate) => key(candidate) === key(point)) ?? -1;
      if (back && at >= 0) back.splice(at, 1);
      return to;
    };
    for (const [start] of segments) {
      for (;;) {
        const chain: Polyline = [start];
        for (let to = take(start); to; to = take(to)) chain.push(to);
        for (let to = take(start); to; to = take(to)) chain.unshift(to);
        if (chain.length < 2) break;
        out.push(chain);
      }
    }
  }
  return out;
}

/** Topographic sheet: contour lines of two massifs and the valley between them. */
function nivel(w: number, h: number): Polyline[] {
  const scale = Math.max(w, h) / 3.1;
  const field = (x: number, y: number) => {
    const warpX = fbm(x / scale + 3, y / scale + 8, 71, 3) - 0.5;
    const warpY = fbm(x / scale + 19, y / scale + 2, 73, 3) - 0.5;
    const peak = (px: number, py: number, r: number) =>
      Math.exp(-(((x - px * w) / (r * w)) ** 2 + ((y - py * h) / (r * h)) ** 2));
    return (
      0.58 * fbm(x / scale + warpX * 1.5, y / scale + warpY * 1.5, 77, 4) +
      0.5 * peak(0.3, 0.36, 0.26) +
      0.38 * peak(0.74, 0.7, 0.2)
    );
  };
  const levels = Array.from({ length: 27 }, (_, i) => 0.17 + i * 0.031);
  return contours(w, h, 1.9, field, levels).filter((line) => line.length > 7);
}

/** Fir forest under a ruled moon: each tree is only its drooping boughs; nearer trees hide the ones behind. */
function bradet(w: number, h: number): Polyline[] {
  const random = mulberry(2024);
  const lines: Polyline[] = [];
  const front: Array<{ x: number; top: number; base: number; half: number }> = [];
  const hidden = ([x, y]: Point) =>
    front.some((tree) => {
      if (y < tree.top || y > tree.base) return y > tree.base && Math.abs(x - tree.x) < 0.1;
      return Math.abs(x - tree.x) < (tree.half * (y - tree.top)) / (tree.base - tree.top) + 0.35;
    });
  const rows = 4;
  for (let row = 0; row < rows; row++) {
    const depth = row / (rows - 1);
    const size = mix(h * 0.64, h * 0.27, depth);
    const spacing = mix(size * 0.36, size * 0.26, depth);
    const planted: typeof front = [];
    for (let x = -spacing * random(); x < w + spacing; x += spacing * (0.62 + random() * 0.85)) {
      const height = size * (0.66 + random() * 0.42);
      const base = mix(h * 1.03, h * 0.6, depth) + (fbm(x / 60, row, 5, 2) - 0.5) * h * 0.13;
      const tree = { x, top: base - height, base, half: height * (0.19 + random() * 0.045) };
      const trunk = Array.from({ length: 24 }, (_, i): Point => [x, tree.top - 1.5 + ((height + 1.5) * i) / 23]);
      lines.push(...runs(trunk, (point) => !hidden(point) && !planted.some((other) => inside(other, point))));
      const pitch = mix(1.75, 1.95, depth);
      for (let y = tree.top + 1.2; y < base - 1; y += pitch) {
        const reach = (tree.half * (y - tree.top)) / height;
        for (const side of [-1, 1]) {
          const length = reach * (0.72 + 0.42 * hash(Math.round(y * 9), Math.round(x * 7) + side, 3));
          const droop = 0.5 + 0.16 * hash(Math.round(y * 5), side, 9);
          const bough = Array.from({ length: 9 }, (_, i): Point => {
            const t = i / 8;
            return [x + side * length * t, y + length * droop * t + 0.6 * Math.sin(t * Math.PI)];
          });
          lines.push(...runs(bough, (point) => !hidden(point) && !planted.some((other) => inside(other, point))));
        }
      }
      planted.push(tree);
    }
    front.push(...planted);
  }
  const [mx, my, r] = [w * 0.3, h * 0.24, Math.min(w, h) * 0.15];
  lines.push(...runs(arc(mx, my, r, 0, TAU, 0.7), (point) => !hidden(point)));
  for (let y = -r + 1.6; y < r; y += 1.6) {
    const half = Math.sqrt(r * r - y * y);
    // The waning moon: the disc minus a second one, slid to the left.
    const lit = r * 0.94 * r * 0.94 - y * y;
    const start = lit > 0 ? Math.max(mx - half, mx - r * 0.52 + Math.sqrt(lit)) : mx - half;
    if (mx + half - start < 0.6) continue;
    const row = Array.from({ length: 30 }, (_, i): Point => [mix(start, mx + half, i / 29), my + y]);
    lines.push(...runs(row, (point) => !hidden(point)));
  }
  return lines;
}

function inside(tree: { x: number; top: number; base: number; half: number }, [x, y]: Point) {
  return y > tree.top && y < tree.base && Math.abs(x - tree.x) < (tree.half * (y - tree.top)) / (tree.base - tree.top) - 0.15;
}

/** Open sea: ruled swells that tighten towards the horizon, parted by the light of a low sun. */
function marea(w: number, h: number): Polyline[] {
  const lines: Polyline[] = [];
  const skyline = h * 0.34;
  const sunX = w * 0.36;
  const rows = Math.round(h / 1.75);
  const step = 1;
  const count = Math.floor(w / step) + 2;
  const floor = new Float64Array(count).fill(h + 5);
  for (let k = rows; k >= 0; k--) {
    const t = k / rows;
    const y0 = skyline + (h * 1.04 - skyline) * Math.pow(t, 1.55);
    const swell = mix(0.12, h * 0.042, Math.pow(t, 1.25));
    const reach = mix(9, 46, t);
    const row = Array.from({ length: count }, (_, i): Point => {
      const x = i * step;
      const drift = fbm(x / (reach * 2.6), t * 6, 31, 3) * 7;
      const wave = Math.sin(x / reach + drift + t * 21) + 0.45 * Math.sin((x / reach) * 2.3 - t * 34 + drift);
      const crest = Math.pow(Math.max(0, wave / 1.45), 2.2);
      return [x, y0 - swell * (0.45 * wave + 1.15 * crest)];
    });
    const lane = mix(w * 0.012, w * 0.13, Math.pow(t, 0.8));
    lines.push(
      ...runs(row, ([x, y], i) => {
        if (y > floor[i] - 0.45) return false;
        const glint = Math.abs(x - sunX) < lane * (0.55 + noise(x / 5, k * 1.7, 12) * 0.8);
        return !(glint && noise(x / mix(3, 11, t), k * 2.3, 44) > 0.4);
      }),
    );
    row.forEach(([, y], i) => (floor[i] = Math.min(floor[i], y)));
  }
  const r = Math.min(h * 0.2, w * 0.16);
  const cy = skyline - r * 0.42;
  for (let ring = r; ring > 0.8; ring -= 1.75) {
    lines.push(...runs(arc(sunX, cy, ring, 0, TAU, 0.8), ([, y]) => y < skyline - 0.6));
  }
  for (let y = skyline - 2.2, gap = 2.6; y > 2; y -= gap, gap *= 1.13) {
    const row = Array.from({ length: count }, (_, i): Point => [i * step, y + (fbm((i * step) / 40, y, 8, 2) - 0.5) * 2.4]);
    lines.push(
      ...runs(
        row,
        ([x, py]) => Math.hypot(x - sunX, py - cy) > r + 2.4 && noise(x / 26, y / 4, 61) > 0.36 + (skyline - y) / (h * 1.1),
      ),
    );
  }
  return lines;
}

/** Total eclipse: a bare disc and a corona of a few hundred radial strokes. */
function eclipsa(w: number, h: number): Polyline[] {
  const lines: Polyline[] = [];
  const [cx, cy] = [w / 2, h / 2];
  const r = Math.min(w, h) * 0.2;
  lines.push(arc(cx, cy, r, 0, TAU, 0.6), arc(cx, cy, r + 0.9, 0, TAU, 0.6));
  const rays = Math.round((TAU * r) / 0.52);
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * TAU;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    const plume = Math.pow(fbm(ux * 1.7 + 5, uy * 1.7 + 5, 91, 3), 1.7);
    const start = r + 2 + (i % 2) * 2.4 + (i % 4 === 1 ? 4 : 0);
    const end = r + Math.min(w, h) * (0.05 + 0.62 * plume) * (0.45 + 0.55 * hash(i, 7, 13));
    const curl = (fbm(ux * 2.4 + 9, uy * 2.4 + 1, 17, 2) - 0.5) * 0.24;
    if (end - start < 2) continue;
    const n = 14;
    const ray = Array.from({ length: n + 1 }, (_, k): Point => {
      const d = mix(start, end, k / n);
      const angle = a + curl * Math.pow(k / n, 1.6);
      return [cx + d * Math.cos(angle), cy + d * Math.sin(angle)];
    });
    lines.push(ray);
    // The strokes break up into dashes as the corona thins out.
    if (i % 3 === 0) {
      const from = end + 2 + 3 * hash(i, 1, 3);
      const to = from + 3 + 9 * hash(i, 2, 5) * plume * 2;
      lines.push([
        [cx + from * Math.cos(a + curl), cy + from * Math.sin(a + curl)],
        [cx + to * Math.cos(a + curl), cy + to * Math.sin(a + curl)],
      ]);
    }
  }
  return lines;
}

/** Growth rings of an old spruce, off-centre, with two drying cracks. */
function inele(w: number, h: number): Polyline[] {
  const lines: Polyline[] = [];
  const [cx, cy] = [w * 0.46, h * 0.53];
  const limit = Math.min(w, h) * 0.45;
  const cracks = [
    { angle: -0.62, width: 0.05, from: 0.3 },
    { angle: 2.45, width: 0.028, from: 0.52 },
  ];
  let radius = 0.9;
  for (let ring = 0; radius < limit * 0.99; ring++) {
    const share = radius / limit;
    const n = Math.max(24, Math.ceil((TAU * radius) / 0.9));
    const loop = Array.from({ length: n + 1 }, (_, i): Point => {
      const a = (i / n) * TAU;
      const [ux, uy] = [Math.cos(a), Math.sin(a)];
      const broad = fbm(ux * 0.9 + 4, uy * 0.9 + 4, 53, 2) - 0.5;
      const fine = fbm(ux * (2 + share * 5) + 9, uy * (2 + share * 5) + radius / 26, 57, 3) - 0.5;
      const r = radius * (1 + 0.24 * broad * Math.min(1, share * 2) + 0.075 * fine * share);
      return [cx + r * ux + share * w * 0.035, cy + r * uy - share * h * 0.03];
    });
    lines.push(
      ...runs(loop, (_, i) => {
        const a = (i / n) * TAU;
        return cracks.every((crack) => {
          if (share < crack.from) return true;
          const delta = Math.atan2(Math.sin(a - crack.angle), Math.cos(a - crack.angle));
          return Math.abs(delta + 0.02 * Math.sin(radius / 2.3)) > crack.width * (share - crack.from) * 2.2;
        });
      }),
    );
    // Wet and dry years: the spacing drifts, with a narrow late-wood pair now and then.
    radius += ring % 5 === 4 ? 0.62 : 1.02 + 0.95 * noise(ring / 3.2, 1, 23);
  }
  return lines;
}

/** Pressed fern: a rachis, its pinnae, and every leaflet with its midrib. */
function feriga(w: number, h: number): Polyline[] {
  const lines: Polyline[] = [];
  const spine = (t: number): Point => [w * (0.53 + 0.1 * Math.sin(t * 2.5 - 0.35)), h * (0.975 - 0.94 * t)];
  lines.push(Array.from({ length: 70 }, (_, i) => spine(i / 69)));
  const pairs = Math.round(h / 14.5);
  for (let k = 0; k < pairs; k++) {
    const t = 0.13 + 0.85 * (k / pairs);
    const envelope = Math.pow(Math.sin(Math.PI * Math.pow(clamp((t - 0.05) / 0.97, 0, 1), 0.72)), 0.85);
    for (const side of [-1, 1]) {
      const [ox, oy] = spine(t + (side > 0 ? 0.007 : 0));
      const length = Math.min(w * 0.5, h * 0.2) * envelope * (0.93 + 0.12 * hash(k, side, 4));
      if (length < 2) continue;
      const lift = mix(0.12, 0.85, t);
      const rib = (s: number): Point => [
        ox + side * length * s * Math.cos(lift + s * 0.34),
        oy - length * s * Math.sin(lift + s * 0.34),
      ];
      lines.push(Array.from({ length: 16 }, (_, i) => rib(i / 15)));
      const leaflets = Math.max(3, Math.round(length / 2.7));
      for (let j = 1; j < leaflets; j++) {
        const s = j / leaflets;
        const [px, py] = rib(s);
        const [qx, qy] = rib(Math.min(1, s + 0.02));
        const along = Math.atan2(qy - py, qx - px);
        const size = Math.min(length * 0.2, 6.6) * Math.pow(1 - s, 0.62) * (0.65 + 0.35 * Math.min(1, s * 5));
        if (size < 0.9) continue;
        for (const flank of [-1, 1]) {
          const heading = along + flank * 1.02;
          const [ux, uy] = [Math.cos(heading), Math.sin(heading)];
          const outline = Array.from({ length: 13 }, (_, i): Point => {
            const run = i <= 6 ? i / 6 : (12 - i) / 6;
            const width = size * 0.24 * Math.sin(Math.PI * Math.pow(run, 0.8)) * (i <= 6 ? 1 : -1);
            return [px + ux * size * run - uy * width, py + uy * size * run + ux * width];
          });
          lines.push(outline);
        }
      }
    }
  }
  return lines;
}

/** Two sets of rings, each visible only through the other's intervals: the plate shimmers as you walk past. */
function interferenta(w: number, h: number): Polyline[] {
  const lines: Polyline[] = [];
  const pitch = Math.max(1.9, Math.max(w, h) / 165);
  const band = pitch * 6;
  const centres: Point[] = [
    [w * 0.31, h * 0.42],
    [w * 0.69, h * 0.6],
  ];
  const far = Math.hypot(w, h);
  for (const index of [0, 1]) {
    const [cx, cy] = centres[index];
    const [ox, oy] = centres[1 - index];
    for (let r = pitch; r < far; r += pitch) {
      lines.push(
        ...runs(arc(cx, cy, r, 0, TAU, 1.1), ([x, y]) => {
          if (x < -2 || y < -2 || x > w + 2 || y > h + 2) return false;
          const other = Math.floor(Math.hypot(x - ox, y - oy) / band) % 2;
          const own = Math.floor(r / band) % 2;
          return index === 0 ? other === own : other !== own;
        }),
      );
    }
  }
  return lines;
}

/** A child's drawing (house, sun, tree, cat): the example shown on commissions before the customer's own picture. */
function desen(w: number, h: number): Polyline[] {
  const u = Math.min(w, h) / 100;
  const [ox, oy] = [(w - 100 * u) / 2, (h - 100 * u) / 2];
  const wobble = (line: Polyline, seed: number): Polyline => {
    const out: Polyline = [];
    for (let i = 1; i < line.length; i++) {
      const [ax, ay] = line[i - 1];
      const [bx, by] = line[i];
      const n = Math.max(2, Math.ceil(Math.hypot(bx - ax, by - ay) / 2.5));
      for (let k = i === 1 ? 0 : 1; k <= n; k++) {
        const t = k / n;
        const [x, y] = [mix(ax, bx, t), mix(ay, by, t)];
        out.push([x + (noise(x / 6, y / 6, seed) - 0.5) * 1.5, y + (noise(x / 6, y / 6, seed + 9) - 0.5) * 1.5]);
      }
    }
    return out;
  };
  const circle = (x: number, y: number, r: number) => arc(x, y, r, 0, TAU * 1.03, 1.5);
  const shapes: Polyline[] = [
    [
      [22, 82],
      [22, 50],
      [58, 50],
      [58, 82],
      [22, 82],
    ],
    [
      [17, 52],
      [40, 30],
      [63, 52],
    ],
    [
      [35, 82],
      [35, 65],
      [45, 65],
      [45, 82],
    ],
    [
      [26, 56],
      [33, 56],
      [33, 63],
      [26, 63],
      [26, 56],
    ],
    [
      [29.5, 56],
      [29.5, 63],
    ],
    [
      [26, 59.5],
      [33, 59.5],
    ],
    [
      [49, 40],
      [49, 31],
      [54, 31],
      [54, 44],
    ],
    circle(51, 25, 2.6),
    circle(55, 19, 3.6),
    circle(20, 20, 8),
    ...Array.from({ length: 11 }, (_, i): Polyline => {
      const a = (i / 11) * TAU;
      return [
        [20 + 11 * Math.cos(a), 20 + 11 * Math.sin(a)],
        [20 + 16 * Math.cos(a), 20 + 16 * Math.sin(a)],
      ];
    }),
    [
      [76, 82],
      [76, 58],
    ],
    [
      [80, 82],
      [80, 58],
    ],
    circle(78, 47, 11.5),
    circle(74, 45, 1.6),
    circle(82, 49, 1.6),
    circle(78, 41, 1.6),
    [
      [4, 82],
      [96, 82],
    ],
    ...[8, 13, 67, 70, 88, 92].map((x): Polyline => [
      [x, 82],
      [x + 1, 77],
      [x + 2.4, 82],
    ]),
    circle(64, 74, 3.4),
    circle(68.5, 78.5, 4),
    [
      [61.4, 72],
      [61.6, 68.6],
      [63.6, 70.8],
    ],
    [
      [64.8, 70.8],
      [66.6, 68.8],
      [66.8, 72.2],
    ],
    [
      [72.2, 79],
      [75, 75.5],
      [73.6, 72.6],
    ],
  ];
  return shapes.map((shape, index) => wobble(shape, 500 + index).map(([x, y]): Point => [ox + x * u, oy + y * u]));
}

const DRAW: Record<ArtworkKey | typeof SAMPLE_ARTWORK, (w: number, h: number) => Polyline[]> = {
  desen,
  creste,
  nivel,
  bradet,
  marea,
  eclipsa,
  inele,
  feriga,
  interferenta,
};

const cache = new Map<string, Polyline[]>();

/** The work drawn for a w × h mm image field, clipped to it. Cached: the drawing never changes. */
export function artworkLines(key: ArtworkKey | typeof SAMPLE_ARTWORK, w: number, h: number): Polyline[] {
  const id = `${key}/${w}x${h}`;
  let lines = cache.get(id);
  if (!lines) {
    lines = clipLines(DRAW[key](w, h), { x: 0, y: 0, w, h }).map((line) => simplify(line, 0.06));
    if (cache.size > 40) cache.clear();
    cache.set(id, lines);
  }
  return lines;
}

/** How far the diamond travels for a work, in whole metres. */
export function artworkLengthMeters(key: ArtworkKey, w: number, h: number): number {
  const total = artworkLines(key, w, h).reduce(
    (sum, line) => line.reduce((acc, [x, y], i) => (i ? acc + Math.hypot(x - line[i - 1][0], y - line[i - 1][1]) : acc), sum),
    0,
  );
  return Math.max(1, Math.round(total / 1000));
}

/** SVG path data; relative moves keep the file small. `decimals` is the precision in mm. */
export function linesToPath(lines: Polyline[], decimals = 1): string {
  const factor = 10 ** decimals;
  let out = "";
  let [px, py] = [0, 0];
  const pair = (dx: number, dy: number) => {
    const fmt = (value: number) => String(value / factor).replace(/^(-?)0\./, "$1.");
    const [a, b] = [fmt(dx), fmt(dy)];
    return b.startsWith("-") ? a + b : `${a} ${b}`;
  };
  for (const line of lines) {
    const points = line.map(([x, y]) => [Math.round(x * factor), Math.round(y * factor)]);
    const [x0, y0] = points[0];
    let segment = "";
    let [cx, cy] = [x0, y0];
    for (const [x, y] of points.slice(1)) {
      if (x === cx && y === cy) continue;
      const step = pair(x - cx, y - cy);
      segment += segment && !step.startsWith("-") ? ` ${step}` : step;
      [cx, cy] = [x, y];
    }
    if (!segment) continue;
    out += `m${pair(x0 - px, y0 - py)}l${segment}`;
    [px, py] = [cx, cy];
  }
  return out.replace(/^m/, "M");
}
