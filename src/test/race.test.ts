import { describe, expect, it } from 'vitest'
import type { TrackId, Upgrades } from '../types'
import { buildPath, HALF, sub, dot } from '../race/path'
import { layThings, RACES, startRace, stepRace, type Event, type Input } from '../race/sim'

const TRACKS: TrackId[] = ['rookie', 'turbo', 'stunt', 'championship'], UP: Upgrades = { turbo: true, gripWheels: true, sparkleSpeed: true, stuntWings: true }
function drive(track: TrackId, easy: boolean, how: 'nothing' | 'stars') {
  const path = buildPath(track), things = layThings(track, path), o = { track, easy, upgrades: UP, name: 'Dylan' }, S = startRace(o), seen: Partial<Record<Event, number>> = {}
  let n = 0; for (; !S.finished && n < 60 * 240; n++) {
    const inp: Input = { left: false, right: false, go: false }
    if (how === 'stars') { const here = S.me.s % path.length; let best: { d: number; x: number } | null = null; for (const t of things) { let d = t.s - here; if (d < 0) d += path.length; if (d > 2 && d < 26 && t.kind === 'star' && (!best || d < best.d)) best = { d, x: t.x } } if (best) { inp.right = best.x > S.me.x + 0.5; inp.left = best.x < S.me.x - 0.5 } inp.go = n % 40 < 3 && (S.energy > 0.5 || S.me.y > 1) }
    stepRace(S, o, path, things, inp, 1 / 60, (e) => { seen[e] = (seen[e] ?? 0) + 1 })
  }
  return { S, seen, seconds: n / 60 }
}

describe('the tracks', () => {
  it('are smooth, closed and right side up, with real loops', () => {
    for (const id of TRACKS) {
      const p = buildPath(id), F = p.frames, inLoop = (i: number) => p.loops.some(([a, b]) => i >= a && i <= b); expect(p.loops.length).toBeGreaterThan(0)
      F.forEach((f, i) => { const g = F[(i + 1) % F.length]; expect(Math.hypot(...sub(g.p, f.p))).toBeLessThan(1.6); expect(dot(f.t, g.t)).toBeGreaterThan(0.97); if (!inLoop(i)) expect(f.u[1]).toBeGreaterThan(0.8); expect(f.p[1]).toBeGreaterThan(0) })
      expect(Math.min(...F.map((f) => f.u[1]))).toBeLessThan(-0.95)
    }
  })
  it('keep everything on the road', () => { for (const id of TRACKS) for (const t of layThings(id, buildPath(id))) expect(Math.abs(t.x)).toBeLessThan(HALF) })
})
describe('the racing', () => {
  it('always finishes in a sensible time, and easy races are always winnable', () => {
    for (const id of TRACKS) for (const how of ['nothing', 'stars'] as const) { const r = drive(id, true, how); expect(r.S.finished).toBe(true); expect(r.S.won, `${id} ${how}`).toBe(true); expect(r.seconds).toBeGreaterThan(25); expect(r.seconds).toBeLessThan(130) }
  })
  it('rewards steering: chasing stars beats sitting still', () => {
    for (const id of TRACKS) { const idle = drive(id, true, 'nothing'), keen = drive(id, true, 'stars'); expect(keen.S.stars).toBeGreaterThan(idle.S.stars * 1.4); expect(keen.seconds).toBeLessThan(idle.seconds) }
  })
  it('wakes Rex on the third honk', () => { const r = drive('stunt', true, 'stars'); expect(r.seen.caught).toBe(2); expect(r.seen.woke).toBe(1) })
  it('gives every race its own rivals', () => { expect(RACES.turbo.rivals[0].who).toBe('ziggy'); expect(RACES.championship.rivals[0].who).toBe('viper'); expect(RACES.stunt.chase).toBe(true) })
})
