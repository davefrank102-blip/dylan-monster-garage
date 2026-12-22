import type { TrackId, Upgrades } from '../types'
import { HALF, type Path } from './path'

export type ThingKind = 'star' | 'boost' | 'ramp' | 'cone' | 'oil' | 'barrel' | 'shark' | 'crusher'
export interface Thing { kind: ThingKind; s: number; x: number; id: number; phase: number }
export interface RaceInfo { name: string; laps: number; rivals: { name: string; who: 'bolt' | 'ziggy' | 'viper' | 'kart'; skill: number }[]; chase?: boolean; beats: string }
/** beats: one letter per 46 metres of road, repeated around the lap.
 *  s star line · c star curve · z star zigzag · b boost pad · r ramp with stars in the air · n cones to weave · o oil · l rolling barrels · k leaping shark · m crusher · . breather */
export const RACES: Record<TrackId, RaceInfo> = {
  rookie: { name: 'Rookie Loop', laps: 2, rivals: [{ name: 'Bolt', who: 'bolt', skill: 1 }, { name: 'Red', who: 'kart', skill: 0.96 }, { name: 'Dot', who: 'kart', skill: 0.92 }], beats: '.sbczrsncrbzsr' },
  turbo: { name: 'Turbo Tunnel', laps: 2, rivals: [{ name: 'Ziggy', who: 'ziggy', skill: 1.02 }, { name: 'Red', who: 'kart', skill: 0.95 }, { name: 'Dot', who: 'kart', skill: 0.93 }, { name: 'Moe', who: 'kart', skill: 0.9 }], beats: '.sbzorcnbsrzlcbo' },
  stunt: { name: 'Catch Rex!', laps: 9, rivals: [], chase: true, beats: '.scbznrsokcbzlrsn' },
  championship: { name: 'The Championship', laps: 2, rivals: [{ name: 'Viper', who: 'viper', skill: 1.04 }, { name: 'Ziggy', who: 'ziggy', skill: 1.0 }, { name: 'Bolt', who: 'bolt', skill: 0.97 }, { name: 'Red', who: 'kart', skill: 0.92 }], beats: '.sbzmrcnkbsorzlcmbs' },
}
export interface Racer { name: string; who: string; s: number; x: number; vx: number; y: number; vy: number; v: number; spin: number; safe: number; push: number; done: number; lean: number; skill: number; aim: number }
export interface Input { left: boolean; right: boolean; go: boolean }
export type Event = 'count' | 'go' | 'star' | 'boost' | 'turbo' | 'empty' | 'jump' | 'trick' | 'land' | 'spin' | 'cone' | 'rail' | 'bump' | 'pass' | 'passed' | 'lap' | 'lastlap' | 'finish' | 'near' | 'caught' | 'woke'
export interface RaceState {
  t: number; count: number; started: boolean; finished: boolean; place: number; lap: number; laps: number; stars: number; energy: number; turbo: number; pad: number; trick: number; trickDone: boolean; streak: number
  me: Racer; rivals: Racer[]; taken: Map<number, number>; knocked: Map<number, { t: number; dir: number }>; rex: { s: number; x: number; dir: number; hits: number; stun: number; jump: number } | null; won: boolean
}
export interface RaceSetup { track: TrackId; easy: boolean; upgrades: Upgrades; name: string }

/** Lays out everything on the road. The same track always looks the same, so kids can learn it. */
export function layThings(track: TrackId, path: Path): Thing[] {
  const out: Thing[] = [], beats = RACES[track].beats, GAP = 46; let id = 0, seed = track.length * 97 + 13
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 }, put = (kind: ThingKind, s: number, x: number) => { out.push({ kind, s: s % path.length, x, id: id++, phase: rnd() * 6 }) }
  const nearLoop = (s: number, pad: number) => path.loops.some(([a, b]) => s > a - pad && s < b + 10)
  for (let i = 0, s = 40; s < path.length - 24; i++, s += GAP) {
    const k = beats[i % beats.length], side = rnd() < 0.5 ? -1 : 1
    if (nearLoop(s + 12, 30)) { if (!nearLoop(s, 0)) { put('boost', s, 0) } continue }
    if (k === 's') { const x = side * 3.4; for (let j = 0; j < 5; j++) put('star', s + j * 6, x) }
    if (k === 'c') for (let j = 0; j < 7; j++) put('star', s + j * 5, Math.sin((j / 6) * Math.PI) * 4.4 * side)
    if (k === 'z') for (let j = 0; j < 6; j++) put('star', s + j * 7, (j % 2 ? 1 : -1) * 3.2 * side)
    if (k === 'b') { put('boost', s + 8, side * 3); put('star', s + 20, side * 3); put('star', s + 26, side * 3) }
    if (k === 'r') { put('ramp', s, 0); for (let j = 0; j < 4; j++) put('star', s + 16 + j * 8, (j - 1.5) * 1.6 * side) }
    if (k === 'n') { for (const [d, x] of [[0, -3.6], [0, 0.4], [16, 3.6], [16, -0.4], [32, -3.6], [32, 0.4]] as const) put('cone', s + d, x * side); put('star', s + 0, 4 * side); put('star', s + 16, -4 * side); put('star', s + 32, 4 * side) }
    if (k === 'o') { put('oil', s + 6, -2.8 * side); put('oil', s + 26, 2.8 * side); put('star', s + 6, 3 * side); put('star', s + 26, -3 * side) }
    if (k === 'l') { put('barrel', s + 10, 0); put('barrel', s + 30, 0) }
    if (k === 'k') { put('shark', s + 16, 0); put('star', s + 16, 4.6 * side) }
    if (k === 'm') { put('crusher', s + 18, 0) }
  }
  return out
}
/** Where a moving hazard is right now, across the road. */
export const hazardX = (h: Thing, t: number) => (h.kind === 'barrel' ? Math.sin(t * 1.5 + h.phase) * 4.4 : h.kind === 'shark' ? Math.sin(t * 1.15 + h.phase) * 7.5 : h.x)
export const crusherShut = (h: Thing, t: number) => Math.max(0, Math.sin(t * 1.9 + h.phase)) ** 0.7

const racer = (name: string, who: string, s: number, x: number, skill: number): Racer => ({ name, who, s, x, vx: 0, y: 0, vy: 0, v: 0, spin: 0, safe: 0, push: 0, done: 0, lean: 0, skill, aim: x })
export function startRace(o: RaceSetup): RaceState {
  const R = RACES[o.track], n = R.rivals.length
  return { t: 0, count: 3.6, started: false, finished: false, place: n + 1, lap: 1, laps: R.laps, stars: 0, energy: 0.4, turbo: 0, pad: 0, trick: 0, trickDone: false, streak: 0, me: racer(o.name, 'me', 0, n ? 2.6 : 0, 1), rivals: R.rivals.map((r, i) => racer(r.name, r.who, 8 + i * 8, i % 2 ? 2.8 : -2.8, r.skill)), taken: new Map(), knocked: new Map(), rex: R.chase ? { s: 92, x: 0, dir: 1, hits: 0, stun: 0, jump: 0 } : null, won: false }
}
export const CRUISE = 43
const GRAV = 27
let pressed = false

/** Advance the race by dt. Mutates and returns the state; `emit` reports things worth hearing or seeing. */
export function stepRace(S: RaceState, o: RaceSetup, path: Path, things: Thing[], inp: Input, dt: number, emit: (e: Event, d?: number) => void): RaceState {
  const L = path.length, me = S.me, end = L * S.laps
  if (!S.started) { const c = Math.ceil(S.count - 0.6); S.count -= dt; const d = Math.ceil(S.count - 0.6); if (d !== c && d > 0) emit('count', d); if (S.count <= 0.6) { S.started = true; emit('go') } return S }
  S.t += dt; const tap = inp.go && !pressed; pressed = inp.go
  const steer = S.finished ? 0 : (inp.right ? 1 : 0) - (inp.left ? 1 : 0), grip = o.upgrades.gripWheels ? 1.15 : 1
  me.safe = Math.max(0, me.safe - dt); me.spin = Math.max(0, me.spin - dt); S.pad = Math.max(0, S.pad - dt); S.turbo = Math.max(0, S.turbo - dt)
  // --- go button: turbo on the ground, trick in the air
  if (tap && !S.finished) {
    if (me.y > 0.4 && !S.trickDone && S.trick <= 0) { S.trick = 0.62; S.trickDone = true; emit('trick'); S.energy = Math.min(1, S.energy + 0.25); S.stars += 3 }
    else if (me.y <= 0.4) { if (S.energy > 0.18) { S.turbo = o.upgrades.turbo ? 2 : 1.5; S.energy = Math.max(0, S.energy - 0.34); emit('turbo') } else emit('empty') }
  }
  S.trick = Math.max(0, S.trick - dt)
  const want = me.spin > 0 ? 15 : CRUISE + (o.upgrades.sparkleSpeed ? 2 : 0) + (S.turbo > 0 ? (o.upgrades.turbo ? 23 : 18) : 0) + (S.pad > 0 ? 17 : 0); me.v += ((S.finished ? 26 : want) - me.v) * Math.min(1, dt * (want > me.v ? 2.1 : 1.5))
  const want2 = steer * 13.5 * grip * (me.y > 0.4 ? 0.7 : 1) * (me.spin > 0 ? 0.3 : 1); me.vx += (want2 - me.vx) * Math.min(1, dt * 9); me.x += (me.vx + me.push) * dt; me.push *= Math.max(0, 1 - dt * 5); me.lean += (steer - me.lean) * Math.min(1, dt * 8)
  if (Math.abs(me.x) > HALF - 1.2) { me.x = Math.sign(me.x) * (HALF - 1.2); if (Math.abs(me.vx) > 5) emit('rail', Math.sign(me.x)); me.vx *= -0.2 }
  const before = me.s; me.s += me.v * dt
  if (me.y > 0 || me.vy > 0) { me.y += me.vy * dt; me.vy -= GRAV * dt; if (me.y <= 0) { me.y = 0; me.vy = 0; S.trick = 0; S.trickDone = false; emit('land') } }
  // --- things on the road
  const lap = Math.floor(me.s / L), here = me.s - lap * L
  for (const h of things) {
    let d = h.s - here; if (d > L / 2) d -= L; if (d < -L / 2) d += L; const reach = me.v * dt + 1.9; if (Math.abs(d) > reach || S.finished) continue
    const gone = S.taken.get(h.id); if (gone !== undefined && S.t - gone < 9) continue
    const x = hazardX(h, S.t), dx = Math.abs(me.x - x)
    if (h.kind === 'star') { if (dx < 2) { S.taken.set(h.id, S.t); S.stars++; S.streak++; S.energy = Math.min(1, S.energy + 0.075); emit('star', S.streak) } else if (d < 0) S.streak = 0 }
    else if (h.kind === 'boost') { if (dx < 2.7 && me.y < 0.6 && S.pad < 0.5) { S.pad = 1.15; emit('boost') } }
    else if (h.kind === 'ramp') { if (me.y < 0.2 && d < 0.8) { me.vy = o.upgrades.stuntWings ? 18.5 : 16.5; me.y = 0.3; S.trickDone = false; emit('jump') } }
    else if (h.kind === 'cone') { if (dx < 1.55 && me.y < 1.2) { S.taken.set(h.id, S.t); S.knocked.set(h.id, { t: S.t, dir: Math.sign(x - me.x) || 1 }); me.v *= 0.86; emit('cone') } }
    else if (me.safe <= 0 && me.y < 2) {
      const hit = h.kind === 'crusher' ? crusherShut(h, S.t) > 0.62 && Math.abs(me.x) > 2.1 - crusherShut(h, S.t) * 1.1 && Math.abs(me.x) < 9 : dx < (h.kind === 'shark' ? 2.3 : 1.9)
      if (hit) { me.spin = 0.95; me.safe = 2.6; me.v *= 0.55; S.turbo = 0; S.pad = 0; emit('spin') }
    }
  }
  // --- rivals: always close enough to be exciting
  const left = 1 - me.s / end
  for (const r of S.rivals) {
    if (r.done && r.s > end + 60) { r.v *= 1 - dt; r.s += r.v * dt; continue }
    const gap = r.s - me.s, e = o.easy; let k = r.skill * (e ? 0.965 : 1.03) - Math.max(-0.3, Math.min(0.3, gap / (e ? 170 : 330))); if (e && left < 0.3 && gap > -6) k = Math.min(k, me.v / CRUISE - 0.16); if (!e && left < 0.15) k = Math.max(k, 0.98)
    if (S.finished && gap > -12) k = Math.min(k, gap < 12 ? 0.3 : 1) // leave the winner some room
    r.spin = Math.max(0, r.spin - dt); r.v += (CRUISE * k * (r.spin > 0 ? 0.3 : 1) - r.v) * Math.min(1, dt * 1.6); r.s += r.v * dt
    if (Math.random() < dt * 0.6) r.aim = (Math.random() * 2 - 1) * 4; const ahead = gap > 2 && gap < 16; if (ahead && Math.abs(r.aim - me.x) < 2.4 && e) r.aim = me.x > 0 ? -3.4 : 3.4
    const vx = Math.max(-5, Math.min(5, (r.aim - r.x) * 1.6)); r.x += (vx + r.push) * dt; r.push *= Math.max(0, 1 - dt * 5); r.lean += (vx / 5 - r.lean) * Math.min(1, dt * 5); r.x = Math.max(-HALF + 1.2, Math.min(HALF - 1.2, r.x)); r.y = 0
    if (Math.abs(gap) < 3.6 && Math.abs(r.x - me.x) < 2.1 && me.y < 1.2) { const q = Math.sign(r.x - me.x) || 1; r.push = q * 11; me.push = -q * 5; if (S.turbo > 0 || S.pad > 0) { r.spin = 0.7 } if (me.safe <= 0) { emit('bump', q); me.safe = Math.max(me.safe, 0.25) } if (Math.abs(gap) > 1.5) { if (gap > 0) me.v = Math.min(me.v, r.v + 6) } }
    if (!r.done && r.s >= end) r.done = S.t
  }
  const place = 1 + S.rivals.filter((r) => (r.done ? end + 1e4 - r.done : r.s) > (S.finished ? end + 1e4 - me.done : me.s)).length; if (place !== S.place && S.t > 2 && !S.finished) emit(place < S.place ? 'pass' : 'passed', place); if (!S.finished) S.place = place
  // --- Rex, fast asleep and surprisingly quick
  if (S.rex && !S.finished) {
    const q = S.rex, gap = q.s - me.s; q.stun = Math.max(0, q.stun - dt); q.jump = Math.max(0, q.jump - dt); const dash = q.jump > 0 ? 40 : 0, slow = Math.max(0, S.t - q.hits * 16 - 8) * (o.easy ? 0.42 : 0.2)
    q.s += Math.max(CRUISE + 1.5 - Math.min(13, slow) - Math.max(0, (gap - 90) * 0.35), me.v - (gap < 30 ? 11 : 7.5), dash ? CRUISE + dash : 0) * dt; q.x += q.dir * (3.4 + q.hits) * dt; if (Math.abs(q.x) > 3.7) { q.x = Math.sign(q.x) * 3.7; q.dir *= -1 }
    if (gap < 11 && q.stun <= 0 && q.jump <= 0) { q.hits++; if (q.hits >= 3) { S.finished = true; S.won = true; me.done = S.t; S.place = 1; emit('woke') } else { q.jump = 1.9; emit('caught', q.hits) } } else if (gap < 26 && gap > 25.2) emit('near')
  }
  // --- laps and the flag
  const nl = Math.min(S.laps, Math.floor(me.s / L) + 1); if (nl > S.lap) { S.lap = nl; if (!S.rex) emit(nl === S.laps ? 'lastlap' : 'lap', nl) }
  if (!S.rex && !S.finished && me.s >= end && before < end) { S.finished = true; me.done = S.t; S.place = 1 + S.rivals.filter((r) => r.done && r.done < S.t).length; S.won = S.place === 1; emit('finish', S.place) }
  return S
}
