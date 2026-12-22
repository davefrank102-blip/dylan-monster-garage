import { voiceLevel } from '../audio/audio'
import { Painter, type Fx, type Tex } from './gl'
import { poseFor, type Act, type Mood } from './animate'
import { RIGS, type RigId } from './rigs'
import { loadImage, paintHero } from './heroPaint'
import { assetUrl } from '../data/assets'
import type { RacerAppearance } from '../types'

export const W = 1280, H = 720
/** Height in art pixels when standing at the front of a room. Grown-ups tower over kids; Rex towers over everyone. */
const TALL: Record<RigId, number> = { hero: 262, ziggy: 268, bolt: 268, sparky: 338, viper: 348, rex: 392 }
export interface Actor extends Mood {
  id: RigId; x: number; y: number; flip: boolean; shown: boolean; alpha: number
  path: { x: number; y: number; speed: number; done: () => void } | null; actEnd: number; glow: number
}
export interface Prop {
  id: string; src: string | HTMLCanvasElement; x: number; y: number; w: number; h?: number; rot?: number
  float?: boolean; nudge?: [number, number]; shadow?: boolean; shine?: boolean; z?: number; alpha?: number; wobble?: number
}
export type Ambient = 'dust' | 'embers' | 'bubbles' | 'confetti' | 'none'
export interface Look { bg: string; bg2?: string; fx: Fx[]; ambient: Ambient; depth: [number, number]; shade?: [number, number, number] }
interface Bit { x: number; y: number; vx: number; vy: number; r: number; life: number; max: number; c: [number, number, number]; g: number; shape: 0 | 1 | 2; add: boolean; spin: number }

const texCache = new WeakMap<Painter, Map<string, Promise<Tex>>>()
export class Stage {
  p: Painter; t = 0; actors = new Map<RigId, Actor>(); props: Prop[] = []; look: Look | null = null
  night = 0; nightTo = 0; bg2Mix = 0; bg2To = 0; fade = 1; fadeTo = 1; beacon: { x: number; y: number } | null = null
  cam = { x: W / 2, y: H / 2, z: 1 }; private camTo: { x: number; y: number; z: number } | null = null
  private follow: RigId | null = 'hero'; private bits: Bit[] = []; private tex = new Map<string, Tex>(); private canvasTex = new WeakMap<HTMLCanvasElement, Tex>()
  private raf = 0; private last = 0; private bg: Tex | null = null; private bg2: Tex | null = null; private boings: (Fx & { end: number; born: number })[] = []
  private rect = { x: 0, y: 0, w: W, h: H }; private size = { w: 0, h: 0 }; private ro: ResizeObserver; onFrame: ((dt: number) => void) | null = null
  private hold = false; private slimX = W / 2

  canvas: HTMLCanvasElement

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas; this.p = new Painter(canvas); texCache.set(this.p, new Map())
    const measure = () => { const r = canvas.getBoundingClientRect(); this.size = { w: r.width || 960, h: r.height || 540 } }
    measure(); this.ro = new ResizeObserver(measure); this.ro.observe(canvas)
    const tick = (n: number) => { this.raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (n - (this.last || n)) / 1000); this.last = n; if (!this.hold) this.frame(dt) }
    this.raf = requestAnimationFrame(tick)
  }
  dispose() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.p.dispose() }
  /** Pause drawing while a race or the customizer owns the GPU. */
  pause(v: boolean) { this.hold = v; this.last = 0 }

  load(url: string): Promise<Tex> {
    const c = texCache.get(this.p)!; let v = c.get(url)
    if (!v) { v = loadImage(assetUrl(url)).then((i) => { const t = this.p.texture(i); this.tex.set(url, t); return t }); c.set(url, v) }
    return v
  }
  async loadCast() { await Promise.all((Object.keys(RIGS) as RigId[]).filter((k) => k !== 'hero').map((k) => this.load(`art/rigs/${k}.webp`))) }
  async dressHero(r: RacerAppearance) { this.actor('hero').hair = r.hairStyle; this.tex.set('hero', this.p.texture(await paintHero(r))) }

  async setRoom(look: Look, open = false) {
    const [a, b] = await Promise.all([this.load(look.bg), look.bg2 ? this.load(look.bg2) : null])
    this.bg = a; this.bg2 = b; this.look = look; this.bits = []; this.boings = []; this.props = []; this.beacon = null; this.bg2Mix = this.bg2To = open ? 1 : 0; this.camTo = null; this.actors.forEach((k) => { k.shown = false; k.path?.done(); k.path = null })
    for (let i = 0; i < 70; i++) this.ambient(true)
  }
  depth(y: number) { const [a, b] = this.look?.depth ?? [0.62, 1]; return a + (b - a) * Math.max(0, Math.min(1.1, (y - 380) / 300)) }

  actor(id: RigId): Actor {
    let a = this.actors.get(id)
    if (!a) { a = { id, x: 0, y: 0, flip: false, shown: false, alpha: 1, path: null, act: 'idle', at: 0, actEnd: Infinity, talking: false, turn: 0, seed: Object.keys(RIGS).indexOf(id) * 1.3, stride: 0, glow: 0 }; this.actors.set(id, a) }
    return a
  }
  put(id: RigId, x: number, y: number, flip?: boolean) { const a = this.actor(id); a.x = x; a.y = y; if (flip !== undefined) a.flip = flip; a.shown = true; a.path?.done(); a.path = null; if (a.act === 'walk') a.act = 'idle'; return a }
  walk(id: RigId, x: number, y: number, speed = 1): Promise<void> {
    const a = this.actor(id); a.path?.done(); if (!a.shown) this.put(id, x, y)
    if (Math.hypot(a.x - x, a.y - y) < 6) return Promise.resolve()
    return new Promise((done) => { a.path = { x, y, speed, done }; a.act = 'walk'; a.actEnd = Infinity })
  }
  stop(id: RigId) { const a = this.actor(id); a.path?.done(); a.path = null; if (a.act === 'walk') a.act = 'idle' }
  play(id: RigId, act: Act, secs = Infinity) { const a = this.actor(id); a.act = act; a.at = 0; a.actEnd = secs }
  faceTo(id: RigId, x: number) { const a = this.actor(id), d = x - a.x; if (Math.abs(d) < 20) return; if (id === 'rex') a.flip = d > 0; else { a.flip = d < 0; a.turn = 0.35 } }
  camera(x: number, y: number, z: number) { this.camTo = { x, y, z }; this.follow = null }
  release() { this.camTo = null; this.follow = 'hero' }
  /** One-shot rubbery wobble of a painted object. */
  boing(x: number, y: number, rx: number, ry: number, amount = 0.09) { this.boings.push({ kind: 4, x, y, rx, ry, amount, speed: 17, born: this.t, end: this.t + 1 }) }

  burst(x: number, y: number, kind: 'sparkle' | 'confetti' | 'smoke' | 'water' | 'hearts' | 'zzz' | 'sparks', n = 22) {
    const pal: Record<string, [number, number, number][]> = { sparkle: [[1, 0.9, 0.4], [1, 1, 0.8], [1, 0.7, 0.2]], confetti: [[0.9, 0.25, 0.2], [0.15, 0.45, 1], [1, 0.85, 0.15], [0.35, 0.85, 0.3], [0.6, 0.3, 0.9]], smoke: [[0.55, 0.5, 0.48]], water: [[0.4, 0.75, 1], [0.8, 0.95, 1]], hearts: [[1, 0.4, 0.5]], zzz: [[0.8, 0.9, 1]], sparks: [[1, 0.75, 0.3], [1, 0.95, 0.7]] }
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 60 + Math.random() * 230, c = pal[kind][i % pal[kind].length], conf = kind === 'confetti'
      this.bits.push({ x: x + (Math.random() - 0.5) * 30, y: y + (Math.random() - 0.5) * 30, vx: Math.cos(a) * v * (kind === 'smoke' ? 0.35 : 1), vy: Math.sin(a) * v * (kind === 'smoke' ? 0.25 : 1) - (conf ? 200 : 60), r: conf ? 7 : kind === 'smoke' ? 34 : kind === 'sparkle' ? 20 : 8, life: 0, max: conf ? 2.4 : 0.7 + Math.random() * 0.7, c, g: conf ? 260 : kind === 'smoke' ? -30 : kind === 'water' ? 620 : 120, shape: conf ? 1 : kind === 'sparkle' ? 2 : 0, add: !conf && kind !== 'smoke', spin: Math.random() * 6 })
    }
  }
  private ambient(warm = false) {
    const k = this.look?.ambient; if (!k || k === 'none' || this.bits.length > 260) return
    const R = Math.random, life = 4 + R() * 6, b: Bit = { x: R() * W, y: R() * H, vx: (R() - 0.5) * 12, vy: (R() - 0.5) * 8, r: 2 + R() * 3, life: warm ? R() * life : 0, max: life, c: [1, 0.85, 0.55], g: 0, shape: 0, add: true, spin: 0 }
    if (k === 'embers') { b.x = W / 2 + (R() - 0.5) * 420; b.y = 330 + R() * 100; b.vx = (b.x - W / 2) * 0.5; b.vy = 26 + R() * 40; b.c = [1, 0.55, 0.15]; b.max = 2 + R() * 2; b.r = 3 }
    if (k === 'bubbles') { b.c = [0.4, 0.7, 1]; b.vy = -10 - R() * 16; b.y = 200 + R() * 180 }
    if (k === 'confetti') { b.y = -10 + (warm ? R() * H : 0); b.vy = 45 + R() * 50; b.r = 5 + R() * 3; b.shape = 1; b.add = false; b.c = ([[0.9, 0.25, 0.2], [0.15, 0.45, 1], [1, 0.85, 0.15], [0.35, 0.85, 0.3]] as [number, number, number][])[(R() * 4) | 0]; b.spin = 3; b.max = 9 }
    this.bits.push(b)
  }

  toArt(clientX: number, clientY: number): [number, number] {
    const r = this.canvas.getBoundingClientRect(); return [this.rect.x + ((clientX - r.left) / r.width) * this.rect.w, this.rect.y + ((clientY - r.top) / r.height) * this.rect.h]
  }
  toScreen(x: number, y: number): [number, number] { return [((x - this.rect.x) / this.rect.w) * this.size.w, ((y - this.rect.y) / this.rect.h) * this.size.h] }
  hitActor(x: number, y: number): RigId | null {
    let best: Actor | null = null
    for (const a of this.actors.values()) { if (!a.shown) continue; const h = TALL[a.id] * this.depth(a.y), w = h * (a.id === 'rex' ? 0.42 : a.id === 'bolt' ? 0.3 : 0.24); if (Math.abs(x - a.x) < w && y < a.y + 8 && y > a.y - h && (!best || a.y > best.y)) best = a }
    return best?.id ?? null
  }
  headOf(id: RigId): [number, number] { const a = this.actor(id); return [a.x, a.y - TALL[id] * this.depth(a.y) * 0.84] }

  private updateActor(a: Actor, dt: number) {
    a.at += dt
    if (a.path) {
      const dx = a.path.x - a.x, dy = a.path.y - a.y, d = Math.hypot(dx, dy), v = (a.id === 'hero' ? 300 : a.id === 'rex' ? 190 : 230) * this.depth(a.y) * a.path.speed
      if (Math.abs(dx) > 4) { if (a.id === 'rex') a.flip = dx > 0; else a.flip = dx < 0 }
      a.turn += (0.75 - a.turn) * Math.min(1, dt * 8); a.stride += (v * dt) / (TALL[a.id] * this.depth(a.y) * 0.105)
      if (d <= v * dt) { a.x = a.path.x; a.y = a.path.y; const f = a.path.done; a.path = null; a.act = 'idle'; a.at = 0; f() } else { a.x += (dx / d) * v * dt; a.y += (dy / d) * v * dt }
    } else { a.turn += (0.12 - a.turn) * Math.min(1, dt * 2.5); if (a.at > a.actEnd) { a.act = 'idle'; a.at = 0; a.actEnd = Infinity } }
    a.glow *= 1 - Math.min(1, dt * 3)
  }

  private frame(dt: number) {
    this.t += dt; const { w, h } = this.size, dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.onFrame?.(dt)
    this.p.resize(w, h, dpr); this.p.clear(); if (!this.bg || !this.look) return
    this.actors.forEach((a) => this.updateActor(a, dt))
    // camera: always cover the frame, follow the hero, drift gently
    const ease = 1 - Math.pow(0.012, dt), hero = this.actors.get('hero')
    const want = this.camTo ?? (this.follow && hero?.shown ? { x: W / 2 + (hero.x - W / 2) * 0.55, y: H * 0.56, z: 1.012 } : { x: W / 2, y: H / 2, z: 1 })
    const slim = w / h < 1; this.cam.x += (want.x - this.cam.x) * ease; this.cam.y += (want.y - this.cam.y) * ease; this.cam.z += ((this.camTo ? want.z : slim ? 1 : want.z) - this.cam.z) * ease
    if (hero?.shown) { let sx = hero.x; for (const a of this.actors.values()) if (a.talking && a.shown && a.id !== 'hero') sx = (hero.x + a.x * 1.4) / 2.4; this.slimX += (sx - this.slimX) * ease } else this.slimX = W * 0.36
    const cover = Math.max(w / W, h / H) * this.cam.z, vw = w / cover, vh = h / cover
    const cx = slim && !this.camTo && hero ? this.slimX : this.cam.x + Math.sin(this.t * 0.21) * 2
    const x = Math.max(0, Math.min(W - vw, cx - vw / 2)), y = Math.max(0, Math.min(H - vh, this.camTo ? this.cam.y - vh / 2 : H - vh)); this.rect = { x, y, w: vw, h: vh }
    this.p.view(x, y, vw, vh)
    this.night += (this.nightTo - this.night) * Math.min(1, dt * 1.4); this.bg2Mix += (this.bg2To - this.bg2Mix) * Math.min(1, dt * 2.2); this.fade += (this.fadeTo - this.fade) * Math.min(1, dt * 7)
    this.boings = this.boings.filter((b) => b.end > this.t)
    const fx = [...this.boings.map((b) => ({ ...b, amount: b.amount * Math.max(0, 1 - (this.t - b.born)), speed: 17 })), ...this.look.fx]
    this.p.background(this.bg, this.t, fx, this.night, this.bg2, this.bg2Mix, this.fade)
    const n = this.night, sh = this.look.shade ?? [1, 0.97, 0.92], f = this.fade, light: [number, number, number] = [(sh[0] * (1 - n) + 0.7 * n) * f, (sh[1] * (1 - n) + 0.78 * n) * f, (sh[2] * (1 - n) + 1.02 * n) * f]
    type D = { y: number; go: () => void }; const list: D[] = []
    for (const q of this.props) list.push({ y: q.z ?? q.y, go: () => this.drawProp(q, light) })
    for (const a of this.actors.values()) if (a.shown) list.push({ y: a.y, go: () => {
      const tex = this.tex.get(a.id === 'hero' ? 'hero' : `art/rigs/${a.id}.webp`); if (!tex) return
      const g = RIGS[a.id], s = (TALL[a.id] * this.depth(a.y)) / g.tall, r = TALL[a.id] * this.depth(a.y)
      this.p.soft(a.x + 6, a.y - 3, r * (a.id === 'rex' ? 0.42 : a.id === 'bolt' ? 0.34 : 0.24), r * 0.055, [0, 0, 0, 0.62 * a.alpha * f]); this.p.soft(a.x, a.y - 2, r * 0.13, r * 0.03, [0, 0, 0, 0.5 * a.alpha * f])
      this.p.puppet(g, tex, poseFor(a.id, a.talking ? { ...a, level: voiceLevel() } : a, this.t), { x: a.x, y: a.y, scale: s, flip: a.flip, alpha: a.alpha, light, glow: a.glow })
    } })
    list.sort((a, b) => a.y - b.y).forEach((d) => d.go())
    if (Math.random() < 0.5) this.ambient()
    for (const b of this.bits) {
      b.life += dt; b.vy += b.g * dt; b.x += b.vx * dt + (b.shape === 1 ? Math.sin(this.t * 3 + b.spin) * 0.7 : 0); b.y += b.vy * dt; const k = b.life / b.max, al = Math.min(1, k * 5) * (1 - k) * f
      if (b.shape === 1) this.p.soft(b.x, b.y, b.r * (0.35 + 0.65 * Math.abs(Math.sin(this.t * 5 + b.spin))), b.r * 0.8, [b.c[0] * light[0], b.c[1] * light[1], b.c[2] * light[2], Math.min(1, al * 3)], false, 1, b.spin + this.t)
      else this.p.soft(b.x, b.y, b.r, b.r, [...b.c, al * (b.r > 20 && !b.add ? 0.35 : 0.8)], b.add, b.shape)
    }
    this.bits = this.bits.filter((b) => b.life < b.max && b.y < H + 40)
    if (this.beacon) { const s = 0.75 + 0.25 * Math.sin(this.t * 5), { x: bx, y: by } = this.beacon; this.p.soft(bx, by, 80 * s, 80 * s, [1, 0.8, 0.3, 0.34], true); this.p.soft(bx, by, 62 * s, 62 * s, [1, 0.95, 0.6, 0.95], true, 2); for (let i = 0; i < 3; i++) { const a = this.t * 2.4 + i * 2.09; this.p.soft(bx + Math.cos(a) * 46, by + Math.sin(a) * 30, 13, 13, [1, 0.95, 0.7, 0.9], true, 2) } }
  }
  private drawProp(q: Prop, light: [number, number, number]) {
    let t: Tex | undefined
    if (typeof q.src === 'string') { t = this.tex.get(q.src); if (!t) { void this.load(q.src); return } } else { t = this.canvasTex.get(q.src); if (!t) { t = this.p.texture(q.src); this.canvasTex.set(q.src, t) } }
    const h = q.h ?? q.w, wave = 0.5 + 0.5 * Math.sin(this.t * 4), nx = q.nudge ? q.nudge[0] * wave : 0, bob = q.nudge ? q.nudge[1] * wave : q.float ? Math.sin(this.t * 2.4 + q.x) * 5 : 0; let rot = q.rot ?? 0
    if (q.wobble) { q.wobble = Math.max(0, q.wobble - 0.018); rot += Math.sin(this.t * 22) * 0.16 * q.wobble }
    if (q.shadow !== false) this.p.soft(q.x, q.y + h * 0.44, q.w * 0.46, h * 0.09, [0, 0, 0, 0.5 * this.fade])
    if (q.shine) this.p.soft(q.x, q.y + bob, q.w * 0.95, h * 0.95, [1, 0.75, 0.25, 0.2 + 0.1 * Math.sin(this.t * 3)], true)
    this.p.image(t, q.x + nx, q.y + bob, q.w, h, rot, q.alpha ?? 1, q.nudge ? [this.fade, this.fade, this.fade] : light)
    if (q.shine) { const k = (this.t * 0.6 + q.x) % 1.6; if (k < 0.5) this.p.soft(q.x + q.w * 0.22, q.y - h * 0.22 + bob, q.w * 0.3 * Math.sin((k / 0.5) * Math.PI), q.w * 0.3 * Math.sin((k / 0.5) * Math.PI), [1, 1, 0.85, 1], true, 2) }
  }
}
