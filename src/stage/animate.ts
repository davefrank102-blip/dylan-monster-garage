import type { PuppetPose } from './gl'
import { hairAlpha, type RigId } from './rigs'

export type Act = 'idle' | 'walk' | 'cheer' | 'wave' | 'grab' | 'think' | 'sad' | 'sleep' | 'surprise' | 'giggle' | 'dance' | 'point' | 'yawn'
export interface Mood { act: Act; /** seconds since act began */ at: number; talking: boolean; /** how loud the recording is right now, 0 to 1; missing when there is none */ level?: number | null; turn: number; seed: number; /** hero hides a hand etc. */ broken?: boolean; asleep?: boolean; hair?: string; stride: number }

const { sin, cos, max, min, abs, PI } = Math
const ease = (t: number) => { const x = max(0, min(1, t)); return x * x * (3 - 2 * x) }
const bump = (t: number, a: number, b: number) => ease(t / a) * (1 - ease((t - b) / a))

/** Turns a mood into bone angles. Every character shares the timing but moves in their own way. */
export function poseFor(id: RigId, m: Mood, t: number): PuppetPose {
  const s = m.seed, B: PuppetPose['bones'] = {}, A: Record<string, number> = {}
  const add = (k: string, v: PuppetPose['bones'][string]) => { const o = B[k] ?? {}; B[k] = { r: (o.r ?? 0) + (v.r ?? 0), x: (o.x ?? 0) + (v.x ?? 0), y: (o.y ?? 0) + (v.y ?? 0), sx: (o.sx ?? 1) * (v.sx ?? 1), sy: (o.sy ?? 1) * (v.sy ?? 1) } }
  const br = sin(t * 1.9 + s * 3)
  const bt = (t + s * 1.7) % 3.7; let blink = bt < 0.16 ? sin((bt / 0.16) * PI) : 0; if ((t + s * 5) % 11 < 0.3 && (t + s * 5) % 11 > 0.17) blink = max(blink, 0.9)
  const L = m.talking ? m.level : null, syl = m.talking ? L ?? 0.5 + 0.5 * sin(t * 17 + sin(t * 5.3 + s) * 2.2) : 0
  let mouth = L != null ? L * 1.2 - 0.38 + sin(t * 9 + s) * 0.12 * L : m.talking ? syl * 1.5 - 0.75 : -0.12, turn = m.turn
  // breathing and weight shift
  add('chest', { sy: 1 + br * 0.008, sx: 1 - br * 0.004 }); add('head', { r: sin(t * 0.8 + s) * 0.025, y: br * 1.4 }); add('hips', { x: sin(t * 0.55 + s) * 2.2 })
  if (m.talking) { add('head', { r: sin(t * 3.1 + s) * 0.045, y: L != null ? -L * 5 : -abs(sin(t * 6.2)) * 3 }); add('chest', { r: sin(t * 2.2 + s) * 0.012 }); turn += sin(t * 1.7) * 0.15 }

  const isKid = id === 'hero' || id === 'ziggy'
  let up = id === 'ziggy' ? 1 : 0 // Ziggy's painted thumbs-up is his resting pose
  let swing = 0
  if (m.act === 'walk') {
    const p = m.stride, dir = 1; mouth = m.talking ? mouth : 0
    if (id === 'bolt') { add('root', { y: -abs(sin(p * 2)) * 2 }); add('chest', { r: 0.05 + sin(p) * 0.03 }); add('ant', { r: sin(p * 1.6) * 0.35 }); add('armL', { r: sin(p) * 0.25 }); add('armR', { r: -sin(p) * 0.25 }) }
    else if (id === 'rex') { add('legL', { r: sin(p) * 0.3, y: -max(0, cos(p)) * 16 }); add('legR', { r: -sin(p) * 0.3, y: -max(0, -cos(p)) * 16 }); add('root', { y: -abs(sin(p)) * 10, r: sin(p) * 0.03 }); add('head', { r: sin(p * 2) * 0.05 }) }
    else {
      const k = id === 'sparky' ? 0.24 : 0.34
      for (const [L, q] of [['L', p], ['R', p + PI]] as const) { const h = (sin(q) * k + 0.1 * (L === 'L' ? 1 : -1)) * dir; add('leg' + L, { r: -h, y: -max(0, cos(q)) * 5 }); add('knee' + L, { r: max(0, cos(q)) * 0.5 }); add('foot' + L, { r: -max(0, cos(q)) * 0.25 }) }
      add('root', { y: -abs(cos(p)) * (id === 'sparky' ? 5 : 8) }); add('hips', { r: sin(p) * 0.03 }); add('chest', { r: 0.045 - sin(p) * 0.045 }); add('head', { r: -0.02 + sin(p) * 0.035 })
      swing = sin(p); if (id === 'sparky') { add('armR', { r: sin(p) * 0.2 }); add('armL', { r: -sin(p) * 0.12 }) }
    }
  }
  const a = m.at
  if (m.act === 'cheer' || m.act === 'dance') {
    const j = abs(sin(a * (m.act === 'dance' ? 5 : 6.5))); add('root', { y: -j * (id === 'sparky' ? 14 : id === 'viper' ? 8 : 26), sy: 1 + (j - 0.5) * 0.05, sx: 1 - (j - 0.5) * 0.04 })
    up = ease(a / 0.22); mouth = max(mouth, 0.7); add('head', { r: sin(a * 6.5) * 0.08 }); if (m.act === 'dance') { add('hips', { r: sin(a * 5) * 0.09, x: sin(a * 5) * 12 }); add('chest', { r: -sin(a * 5) * 0.12 }); turn += sin(a * 2.5) * 0.7 }
    add('armL', { r: id === 'bolt' ? 2.1 + sin(a * 13) * 0.3 : id === 'sparky' ? -0.4 + sin(a * 9) * 0.18 : 0 }); if (id === 'bolt') add('armR', { r: -2.1 - sin(a * 13) * 0.3 }); if (id === 'sparky') add('armR', { r: -0.5 - sin(a * 9) * 0.2 })
  } else if (m.act === 'wave') {
    const w = bump(a, 0.25, 1.9); if (id === 'hero') { up = w; add('arm', { r: sin(a * 11) * 0.16 * w }) } if (id === 'ziggy') add('arm', { r: sin(a * 11) * 0.16 * w })
    if (id === 'bolt') add('armR', { r: -2.3 * w + sin(a * 12) * 0.35 * w }); if (id === 'sparky') add('armL', { r: (-0.35 + sin(a * 10) * 0.2) * w }); if (id === 'viper') add('head', { r: -0.12 * w, y: 5 * w }); if (id === 'rex') add('arm', { r: sin(a * 11) * 0.4 * w })
    add('head', { r: 0.07 * w })
  } else if (m.act === 'grab') { const w = bump(a, 0.2, 0.55); add('chest', { r: 0.2 * w, y: 9 * w }); add('head', { r: 0.1 * w }); add('arm2', { r: -1.15 * w }); add('fore2', { r: -0.35 * w }); add('hips', { y: 5 * w }) }
  else if (m.act === 'think' || m.act === 'point') { const w = ease(a / 0.3); add('head', { r: -0.1 * w }); turn += (m.act === 'think' ? -0.5 : 0.7) * w; if (id === 'sparky') add('armL', { r: -0.42 * w }); if (m.act === 'point') { add('arm2', { r: -1.35 * w }) } }
  else if (m.act === 'sad') { const w = ease(a / 0.5); add('head', { r: 0.13 * w, y: 9 * w }); add('chest', { r: 0.05 * w, y: 5 * w, sy: 1 - 0.025 * w }); mouth = m.talking ? mouth * 0.6 - 0.3 : -0.85; blink = max(blink, 0.3 * w) }
  else if (m.act === 'surprise') { const w = bump(a, 0.09, 0.9); add('root', { y: -bump(a, 0.12, 0.2) * 30 }); add('head', { y: -7 * w, sy: 1 + 0.03 * w }); mouth = max(mouth, 1.1 * w); blink = 0; if (id === 'bolt') { add('ant', { r: sin(a * 30) * 0.6 * w }); add('armL', { r: 0.8 * w }); add('armR', { r: -0.8 * w }) } }
  else if (m.act === 'giggle') { const w = bump(a, 0.15, 1.3); add('chest', { y: abs(sin(a * 14)) * 5 * w, r: sin(a * 7) * 0.03 * w }); add('head', { r: sin(a * 14) * 0.05 * w, y: abs(sin(a * 14)) * 4 * w }); blink = max(blink, 0.85 * w); mouth = max(mouth, 0.9 * w) }
  else if (m.act === 'yawn') { const w = bump(a, 0.7, 1.7); add('head', { r: 0.22 * w, y: -8 * w }); add('chest', { sy: 1 + 0.03 * w }); mouth = 1.7 * w; blink = max(blink, w) }

  if (isKid) {
    if (id === 'hero') {
      Object.assign(A, hairAlpha(m.hair ?? 'spiky')); add('hairL', { r: sin(t * 1.3) * 0.03 - swing * 0.06 }); add('hairR', { r: sin(t * 1.3 + 0.8) * 0.05 - swing * 0.12 })
      // two painted arms: one hangs and swings, one gives the thumbs-up; they trade places mid-lift
      const lift = ease(up), raised = lift > 0.5
      A.armUp = raised ? 1 : 0; A.armDown = raised ? 0 : 1
      add('arm', { r: (1 - lift) * 1.1 + sin(t * 1.4 + s) * 0.02 })
      add('arm2', { r: -lift * 1.5 - swing * 0.42 + sin(t * 1.4 + s) * 0.03 }); add('fore2', { r: -abs(swing) * 0.3 - lift * 0.9 + sin(t * 1.4 + s + 1) * 0.03 })
    } else add('arm', { r: sin(t * 1.3) * 0.03 + swing * 0.12 })
    add('scarf', { r: sin(t * 1.6) * 0.05 - swing * 0.12 })
  }
  if (id === 'bolt') { add('ant', { r: sin(t * 2.7) * 0.12 }); add('armR', { r: sin(t * 1.3 + 1) * 0.04 }); add('armL', { r: m.broken ? sin(t * 9) * 0.16 + 0.18 : sin(t * 1.3) * 0.04 }); if (m.broken) add('armL', { y: 14 + sin(t * 4.5) * 5, x: -6 }) }
  if (id === 'viper' && m.talking) add('hips', { r: sin(t * 2) * 0.015 })
  if (id === 'rex') {
    for (const [k, q, o] of [['t1', 0.05, 0], ['t2', 0.08, 0.8], ['t3', 0.11, 1.6], ['t4', 0.14, 2.4]] as const) add(k, { r: sin(t * (m.act === 'cheer' || m.act === 'dance' ? 7 : 1.8) - o) * q })
    add('gearA', { r: t * 0.9 }); add('gearB', { r: -t * 1.7 }); add('arm', { r: sin(t * 2.3) * 0.08 }); A.eye = m.asleep ? 0 : blink > 0.45 ? 0 : 1; if (!m.talking && m.act === 'idle') mouth = 0
  }
  return { bones: B, alpha: A, blink: min(1, blink), mouth: max(-1, min(1.7, mouth)), turn: max(-1, min(1, turn)) }
}
