import type { TrackId } from '../types'

export type V3 = [number, number, number]
export const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
export const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
export const norm = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }

export interface Frame { p: V3; t: V3; u: V3; r: V3 }
export interface Path { id: TrackId; length: number; step: number; frames: Frame[]; loops: [number, number][]; at: (s: number) => Frame }
export const HALF = 6.4 // drivable half-width

/** Plan view control points [x, z, height] and where the loops go (index of the point the loop starts at). */
const PLANS: Record<TrackId, { pts: V3[]; loops: { at: number; r: number }[] }> = {
  rookie: { pts: [[-150, -90, 2], [-90, -110, 2], [-30, -110, 2], [30, -110, 2], [90, -108, 4], [160, -80, 11], [190, -10, 17], [160, 60, 12], [95, 80, 5], [40, 50, 3], [-10, 40, 7], [-60, 75, 12], [-130, 85, 8], [-185, 40, 4], [-190, -30, 2]], loops: [{ at: 2, r: 15 }] },
  turbo: { pts: [[-190, -60, 3], [-140, -120, 3], [-70, -135, 3], [0, -135, 3], [70, -135, 3], [140, -120, 9], [190, -65, 18], [175, 5, 24], [110, 25, 20], [50, -8, 13], [-10, -38, 9], [-75, -30, 9], [-104, 28, 13], [-58, 84, 9], [20, 95, 4], [110, 95, 3], [170, 120, 3], [130, 170, 6], [40, 180, 9], [-60, 175, 6], [-150, 140, 3], [-195, 60, 3]], loops: [{ at: 2, r: 16 }, { at: 14, r: 14 }] },
  stunt: { pts: [[-180, -70, 3], [-120, -125, 3], [-50, -135, 3], [20, -135, 3], [90, -130, 7], [165, -100, 16], [205, -25, 24], [170, 50, 20], [95, 60, 12], [45, 12, 7], [-25, -2, 12], [-86, 44, 19], [-50, 110, 13], [30, 126, 5], [120, 125, 3], [180, 150, 4], [150, 205, 7], [60, 215, 9], [-50, 205, 7], [-150, 170, 4], [-205, 95, 3], [-205, 5, 3]], loops: [{ at: 2, r: 17 }] },
  championship: { pts: [[-200, -80, 3], [-140, -140, 3], [-60, -150, 3], [15, -150, 3], [90, -150, 3], [165, -130, 9], [215, -65, 19], [205, 15, 27], [135, 45, 22], [70, 10, 14], [5, -40, 9], [-66, -46, 9], [-112, 8, 14], [-66, 70, 19], [10, 88, 12], [88, 91, 4], [165, 95, 3], [215, 140, 4], [180, 200, 8], [90, 215, 12], [-10, 215, 8], [-110, 205, 3], [-180, 165, 3], [-220, 90, 3], [-222, 0, 3]], loops: [{ at: 2, r: 17 }, { at: 15, r: 15 }] },
}

function catmull(a: V3, b: V3, c: V3, d: V3, t: number): V3 {
  const f = (i: 0 | 1 | 2) => 0.5 * (2 * b[i] + (c[i] - a[i]) * t + (2 * a[i] - 5 * b[i] + 4 * c[i] - d[i]) * t * t + (3 * b[i] - a[i] - 3 * c[i] + d[i]) * t * t * t)
  return [f(0), f(1), f(2)]
}
const smooth = (x: number) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t) }

/** Lay the road: even steps along a closed curve, world-up with banked corners, vertical loops spliced into the straights. */
export function buildPath(id: TrackId): Path {
  const plan = PLANS[id], P = plan.pts.map(([x, z, y]): V3 => [x, y, z]), n = P.length, STEP = 1
  const fine: V3[] = [], mark: number[] = []
  for (let i = 0; i < n; i++) { mark.push(fine.length); for (let k = 0; k < 40; k++) fine.push(catmull(P[(i + n - 1) % n], P[i], P[(i + 1) % n], P[(i + 2) % n], k / 40)) }
  const cum = [0]; for (let i = 1; i <= fine.length; i++) cum.push(cum[i - 1] + Math.hypot(...sub(fine[i % fine.length], fine[i - 1])))
  const total = cum[fine.length], N = Math.round(total / STEP), base: V3[] = []
  for (let i = 0, j = 0; i < N; i++) { const s = (i / N) * total; while (cum[j + 1] < s) j++; const q = (s - cum[j]) / (cum[j + 1] - cum[j] || 1); base.push(add(fine[j], sub(fine[(j + 1) % fine.length], fine[j]), q)) }
  const tan = base.map((_, i) => norm(sub(base[(i + 2) % N], base[(i + N - 2) % N])))
  // signed curvature, smoothed, becomes bank
  const curve = tan.map((_, i) => { const q = tan[(i + 6) % N], p = tan[(i + N - 6) % N]; return (p[2] * q[0] - p[0] * q[2]) / 12 }), bank = curve.map((_, i) => { let v = 0; for (let k = -14; k <= 14; k++) v += curve[(i + k + N) % N]; return Math.max(-0.42, Math.min(0.42, (v / 29) * 15)) })
  const loops = plan.loops.map((l) => ({ i: Math.round((cum[mark[l.at]] / total) * N) + 6, r: l.r })), SHIFT = HALF * 2 + 4
  // sideways room for each loop: ease left before it, come out right, drift back
  const lat = new Array<number>(N).fill(0); for (const l of loops) for (let k = 1; k <= 62; k++) { lat[(l.i - k + N) % N] += (-SHIFT / 2) * smooth(1 - k / 62); lat[(l.i + k - 1) % N] += (SHIFT / 2) * smooth(1 - (k - 1) / 62) }
  const frames: Frame[] = [], loopRanges: [number, number][] = []
  for (let i = 0; i < N; i++) {
    const t = tan[i], flat = norm(cross(t, [0, 1, 0])), up0 = norm(cross(flat, t)), c = Math.cos(bank[i]), s = Math.sin(bank[i]), r = norm(add([flat[0] * c, flat[1] * c, flat[2] * c], up0, -s)), u = norm(cross(r, t))
    const hit = loops.find((l) => l.i === i)
    if (hit) {
      const R = hit.r, m = Math.round((2 * Math.PI * R) / STEP), start = frames.length, o = base[i]
      for (let k = 0; k < m; k++) { const a = (k / m) * Math.PI * 2, side = -SHIFT / 2 + SHIFT * smooth(k / m); const p = add(add(add(o, t, Math.sin(a) * R), up0, (1 - Math.cos(a)) * R), flat, side), tt = norm(add([t[0] * Math.cos(a), t[1] * Math.cos(a), t[2] * Math.cos(a)], up0, Math.sin(a))), uu = norm(add([up0[0] * Math.cos(a), up0[1] * Math.cos(a), up0[2] * Math.cos(a)], t, -Math.sin(a))); frames.push({ p, t: tt, u: uu, r: norm(cross(tt, uu)) }) }
      loopRanges.push([start, frames.length])
    }
    frames.push({ p: add(base[i], r, lat[i]), t, u, r })
  }
  // re-derive tangents where the road slides sideways
  const F = frames.length; const inLoop = (i: number) => loopRanges.some(([a, b]) => i >= a - 3 && i <= b + 3)
  const t2 = frames.map((f, i) => (inLoop(i) ? f.t : norm(sub(frames[(i + 2) % F].p, frames[(i + F - 2) % F].p)))); frames.forEach((f, i) => { if (!inLoop(i)) { f.t = t2[i]; f.r = norm(cross(f.t, f.u)); f.u = norm(cross(f.r, f.t)) } })
  const length = F * STEP
  const mix = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
  return { id, length, step: STEP, frames, loops: loopRanges, at: (s) => { const q = (((s % length) + length) % length) / STEP, i = Math.floor(q) % F, j = (i + 1) % F, k = q - Math.floor(q), a = frames[i], b = frames[j]; return { p: mix(a.p, b.p, k), t: norm(mix(a.t, b.t, k)), u: norm(mix(a.u, b.u, k)), r: norm(mix(a.r, b.r, k)) } } }
}
