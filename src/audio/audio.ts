/** One audio graph for the whole game: music and effects share a master so mute and voice-ducking stay simple. */
let ctx: AudioContext | null = null, master: GainNode, musicBus: GainNode, sfxBus: GainNode, voiceBus: GainNode, muted = false
export function audio(): AudioContext | null { return ctx }
export function unlockAudio(): void {
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  if (!ctx) {
    try { ctx = new AC() } catch { return }
    // iPhones and iPads: keep talking even when the ring switch is on silent
    try { const s = (navigator as unknown as { audioSession?: { type: string } }).audioSession; if (s) s.type = 'playback' } catch { /* older phones */ }
    const lim = ctx.createDynamicsCompressor(); master = ctx.createGain(); musicBus = ctx.createGain(); sfxBus = ctx.createGain(); voiceBus = ctx.createGain()
    master.gain.value = muted ? 0 : 1; musicBus.gain.value = 0.55; sfxBus.gain.value = 0.9; voiceBus.gain.value = 1.5; voiceBus.connect(master); musicBus.connect(master); sfxBus.connect(master); master.connect(lim); lim.connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
}
export function setMuted(v: boolean): void { muted = v; if (ctx) master.gain.setTargetAtTime(v ? 0 : 1, ctx.currentTime, 0.03) }
/** Drop the band under a spoken line. */
export function duck(on: boolean): void { if (ctx) musicBus.gain.setTargetAtTime(on ? 0.18 : 0.55, ctx.currentTime, on ? 0.08 : 0.35) }

/** How loud a clip is, 50 times a second, from 0 to 1: this is what moves the mouths. */
const shapes = new WeakMap<AudioBuffer, Float32Array>()
function shapeOf(b: AudioBuffer): Float32Array {
  let e = shapes.get(b); if (e) return e
  const x = b.getChannelData(0), n = Math.floor(b.sampleRate / 50); e = new Float32Array(Math.ceil(x.length / n)); let top = 0
  for (let i = 0; i < e.length; i++) { let q = 0, k = 0; for (let j = Math.max(0, i * n - n / 2) | 0; j < Math.min(x.length, (i + 1) * n + n / 2); j += 2) { q += x[j] * x[j]; k++ } e[i] = Math.sqrt(q / Math.max(1, k)); top = Math.max(top, e[i]) }
  for (let i = 0; i < e.length; i++) e[i] = Math.min(1, (e[i] / Math.max(1e-4, top)) * 1.3) ** 0.8
  shapes.set(b, e); return e
}
let talk: { e: Float32Array; at: number } | null = null
/** How wide the speaker's mouth should be right now, or null when no recording is playing. */
export function voiceLevel(): number | null { if (!talk || !ctx) return null; const i = (ctx.currentTime - talk.at - (ctx.outputLatency || 0)) * 50, k = Math.floor(i), e = talk.e; return k < 0 ? 0 : (e[k] ?? 0) * (1 - i + k) + (e[k + 1] ?? 0) * (i - k) }
/** Plays a recorded line. Returns a way to cut it short without a click. */
export function playVoice(b: AudioBuffer, ended: () => void): () => void {
  if (!ctx) { ended(); return () => {} }
  const c = ctx, s = c.createBufferSource(), g = c.createGain(), me = { e: shapeOf(b), at: c.currentTime }; if (c.state === 'suspended') void c.resume(); s.buffer = b; s.connect(g); g.connect(voiceBus); talk = me
  s.onended = () => { if (talk === me) talk = null; ended() }; s.start()
  return () => { s.onended = null; if (talk === me) talk = null; g.gain.setTargetAtTime(0, c.currentTime, 0.015); try { s.stop(c.currentTime + 0.09) } catch { /* already over */ } }
}

interface Tone { f: number; d: number; type?: OscillatorType; g?: number; to?: number; at?: number; fm?: [number, number]; cut?: number; attack?: number }
function tone(o: Tone, bus: AudioNode = sfxBus, when = 0): void {
  if (!ctx) return
  const t = Math.max(ctx.currentTime, (when || ctx.currentTime) + (o.at ?? 0)), osc = ctx.createOscillator(), g = ctx.createGain(); osc.type = o.type ?? 'sine'; osc.frequency.setValueAtTime(o.f, t)
  if (o.to) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.to), t + o.d)
  if (o.fm) { const m = ctx.createOscillator(), mg = ctx.createGain(); m.frequency.value = o.f * o.fm[0]; mg.gain.setValueAtTime(o.f * o.fm[1], t); mg.gain.exponentialRampToValueAtTime(1, t + o.d * 0.7); m.connect(mg); mg.connect(osc.frequency); m.start(t); m.stop(t + o.d + 0.05) }
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.g ?? 0.1, t + (o.attack ?? 0.006)); g.gain.exponentialRampToValueAtTime(0.0001, t + o.d)
  let n: AudioNode = osc; if (o.cut) { const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = o.cut; osc.connect(l); n = l }
  n.connect(g); g.connect(bus); osc.start(t); osc.stop(t + o.d + 0.05)
}
let noiseBuf: AudioBuffer | null = null
function noise(d: number, g: number, freq: number, o: { type?: BiquadFilterType; to?: number; at?: number; q?: number; attack?: number } = {}, bus: AudioNode = sfxBus, when = 0): void {
  if (!ctx) return
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const a = noiseBuf.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 }
  const t = Math.max(ctx.currentTime, (when || ctx.currentTime) + (o.at ?? 0)), s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), v = ctx.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = o.type ?? 'bandpass'; f.Q.value = o.q ?? 0.8; f.frequency.setValueAtTime(freq, t); if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + d)
  v.gain.setValueAtTime(0.0001, t); v.gain.exponentialRampToValueAtTime(g, t + (o.attack ?? 0.005)); v.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(f); f.connect(v); v.connect(bus); s.start(t, Math.random()); s.stop(t + d + 0.05)
}

const FX: Record<string, () => void> = {
  tap: () => tone({ f: 720, d: 0.06, type: 'triangle', g: 0.07 }), step: () => noise(0.05, 0.05, 420),
  clank: () => { tone({ f: 940, d: 0.35, g: 0.12, fm: [2.76, 2.2] }); tone({ f: 610, d: 0.3, g: 0.09, fm: [3.4, 1.8], at: 0.07 }) },
  ratchet: () => { for (let i = 0; i < 7; i++) { noise(0.035, 0.16, 2600, { at: i * 0.075 }); tone({ f: 260 + i * 26, d: 0.04, type: 'square', g: 0.05, at: i * 0.075 }) } },
  sparkle: () => [1047, 1319, 1568, 2093, 2637].forEach((f, i) => tone({ f, d: 0.35, g: 0.07, at: i * 0.055, fm: [3, 0.4] })),
  pickup: () => [659, 880, 1319].forEach((f, i) => tone({ f, d: 0.28, type: 'triangle', g: 0.12, at: i * 0.075 })),
  star: () => { tone({ f: 1175, d: 0.09, type: 'square', g: 0.045 }); tone({ f: 1760, d: 0.24, type: 'square', g: 0.05, at: 0.07 }) },
  boing: () => { tone({ f: 170, to: 540, d: 0.16, g: 0.17 }); tone({ f: 500, to: 210, d: 0.26, g: 0.13, at: 0.14 }) },
  womp: () => [330, 311, 294, 233].forEach((f, i) => tone({ f, to: f * 0.93, d: i === 3 ? 0.75 : 0.26, type: 'sawtooth', g: 0.075, cut: 900, at: i * 0.27 })),
  honk: () => { for (const at of [0, 0.24]) for (const f of [185, 233, 277]) tone({ f, d: at ? 0.42 : 0.17, type: 'sawtooth', g: 0.07, cut: 1500, at }) },
  horn: () => { for (const at of [0, 0.18]) tone({ f: 415, to: 370, d: 0.15, type: 'square', g: 0.1, cut: 1800, at }) },
  snore: () => { noise(0.9, 0.2, 170, { to: 420, attack: 0.5, q: 2.4 }); noise(0.8, 0.1, 900, { to: 380, at: 0.95, attack: 0.1, q: 1.6 }) },
  yawn: () => tone({ f: 190, to: 105, d: 1.8, type: 'sawtooth', g: 0.12, cut: 700, attack: 0.5 }),
  roar: () => { tone({ f: 175, to: 82, d: 0.75, type: 'sawtooth', g: 0.18, cut: 950, fm: [0.5, 0.9], attack: 0.05 }); noise(0.65, 0.11, 620, { to: 220 }) },
  growl: () => noise(0.6, 0.07, 520, { to: 200, attack: 0.08 }),
  stomp: () => { tone({ f: 92, to: 34, d: 0.5, g: 0.55 }); noise(0.3, 0.16, 160) },
  power: () => { tone({ f: 70, to: 560, d: 1.1, type: 'sawtooth', g: 0.09, cut: 1300, attack: 0.2 }); [523, 784, 1047].forEach((f, i) => tone({ f, d: 0.5, type: 'triangle', g: 0.08, at: 0.9 + i * 0.07 })) },
  turbo: () => { noise(0.75, 0.24, 480, { to: 3200, attack: 0.07 }); tone({ f: 130, to: 620, d: 0.6, type: 'sawtooth', g: 0.08, cut: 1700 }) },
  zoom: () => { noise(0.7, 0.18, 2600, { to: 280, attack: 0.18 }); tone({ f: 420, to: 130, d: 0.65, type: 'sawtooth', g: 0.05, cut: 1300 }) },
  splash: () => { noise(0.6, 0.26, 900, { to: 2600, attack: 0.03 }); for (let i = 0; i < 4; i++) tone({ f: 420 + i * 160, to: 900 + i * 190, d: 0.09, g: 0.06, at: 0.16 + i * 0.09 }) },
  chomp: () => { noise(0.07, 0.3, 1500); tone({ f: 130, to: 60, d: 0.13, type: 'square', g: 0.13 }); noise(0.07, 0.24, 1200, { at: 0.2 }) },
  squeak: () => { tone({ f: 900, to: 1500, d: 0.11, g: 0.12 }); tone({ f: 1400, to: 850, d: 0.14, g: 0.1, at: 0.13 }) }, beep: () => { tone({ f: 980, d: 0.07, type: 'square', g: 0.05 }); tone({ f: 1310, d: 0.09, type: 'square', g: 0.05, at: 0.09 }) },
  crash: () => { noise(0.35, 0.26, 520, { to: 150 }); tone({ f: 150, to: 58, d: 0.25, type: 'triangle', g: 0.26 }) }, bump: () => { tone({ f: 210, to: 95, d: 0.14, type: 'triangle', g: 0.22 }); noise(0.06, 0.12, 900) },
  cheer: () => { noise(1.5, 0.13, 1300, { attack: 0.3, q: 0.4 }); noise(1.3, 0.08, 2400, { attack: 0.4, q: 0.5 }) }, whistle: () => { tone({ f: 1900, to: 2400, d: 0.22, g: 0.05 }) },
  firework: () => { tone({ f: 380, to: 1500, d: 0.5, g: 0.035 }); noise(0.75, 0.24, 1400, { to: 260, at: 0.5 }) }, count: () => tone({ f: 440, d: 0.22, type: 'square', g: 0.08, cut: 1700 }), go: () => { for (const f of [880, 1109, 1319]) tone({ f, d: 0.65, type: 'square', g: 0.055, cut: 2600 }) },
  save: () => { tone({ f: 659, d: 0.12, g: 0.09 }); tone({ f: 988, d: 0.2, g: 0.09, at: 0.1 }) }, wrong: () => { tone({ f: 250, to: 190, d: 0.22, type: 'triangle', g: 0.13 }) }, pop: () => tone({ f: 380, to: 900, d: 0.08, g: 0.14 }),
  fanfare: () => { ([[523, 0], [523, 0.13], [523, 0.26], [698, 0.39], [659, 0.65], [698, 0.78], [880, 0.91]] as const).forEach(([f, at], i) => { for (const m of [1, 1.26, 1.5]) tone({ f: f * m, d: i > 5 ? 0.95 : 0.24, type: 'sawtooth', g: 0.042, cut: 2400, at }) }) },
}
export function playSfx(name: string): void { if (muted || !ctx) return; (FX[name] ?? FX.tap)() }

// ---------------------------------------------------------------- music: tiny step sequencer with an FM band
interface Song { bpm: number; root: number; minor?: boolean; chords: number[]; lead: string; bass: string; drums: string; swing?: number; voice: 'marimba' | 'horn' | 'bell' | 'organ' | 'lead'; level?: number }
/** lead: one char per 8th note. digits are scale degrees, "-" holds, "." rests, "'" lifts the previous note an octave. drums: k kick, s snare, h hat, x kick+hat, S snare+hat. */
const SONGS: Record<string, Song> = {
  title: { bpm: 116, root: 48, chords: [1, 6, 4, 5], lead: '1.3.5-6.5.3-....4.4.6-5.3.2-....1.3.5-8.6.5-....4.6.8-7.5.8-....', bass: '1.1.5.5.', drums: 'x.hsx.h.', voice: 'horn', swing: 0.12 },
  garage: { bpm: 102, root: 48, chords: [1, 1, 4, 5], lead: '5.3.5.6-5.3.....1.2.3.5-3.2.....6.4.6.8-6.4.....5.6.5.3-2.1.....', bass: '1..15.6.', drums: 'x.S.xhS.', voice: 'marimba', swing: 0.24 },
  locker: { bpm: 122, root: 50, chords: [1, 5, 4, 1], lead: '1.5.3.5.1.5.3...2.5.4.5.2.5.4...6.4.2.4.6.8.6...5.3.1.3.5...1...', bass: '1...5...', drums: 'x.h.S.hh', voice: 'bell' },
  paint: { bpm: 108, root: 53, chords: [1, 4, 1, 5], lead: '..5.6.8-..6.5.3-..6.8.6-..5.3.1-..5.6.8-..9.8.6-..5.4.2-..3.2.1-', bass: '1.11.5.7', drums: 'x.S.k.Sh', voice: 'organ', swing: 0.18 },
  dyno: { bpm: 126, root: 45, minor: true, chords: [1, 6, 7, 1], lead: '1..1..3.1..1..5.4..4..6.5...3...1..1..3.5..6..8.7..5..4.5.......', bass: '1.1.1.1.', drums: 'xhShxhSh', voice: 'lead' },
  bay: { bpm: 80, root: 45, minor: true, chords: [1, 4, 6, 5], lead: '1...3...5---4...3...4...1-------6...5...3---1...2...3...2-------', bass: '1---5---', drums: 'k...h...', voice: 'bell', level: 0.85 },
  night: { bpm: 76, root: 50, minor: true, chords: [1, 6, 4, 5], lead: '5---3---1-------6---5---3-------4---3---1---2---5---------------', bass: '1-------', drums: '........', voice: 'bell', level: 0.8 },
  hall: { bpm: 90, root: 48, chords: [1, 5, 6, 4], lead: '1---3-5-8---7-5-6---5-3-4-------1---3-5-9---8-7-8---6-4-5-------', bass: '1---1-5-', drums: 'x...S...', voice: 'horn' },
  podium: { bpm: 124, root: 53, chords: [1, 4, 5, 1], lead: '1.1.3.5-3.5.8---6.6.5.4-6.5.4---5.5.7.9-7.8.9---8.5.6.7.8-------', bass: '1.5.1.5.', drums: 'xhShxhSS', voice: 'horn' },
  win: { bpm: 136, root: 53, chords: [1, 6, 4, 5], lead: "8.8.7.8-5.....8.8.9.8.7-6-5...6.6.6.8-6.4.....7.7.8.9.8-------.", bass: '1.1.5.5.', drums: 'xhShxhSh', voice: 'horn' },
  race: { bpm: 152, root: 45, minor: true, chords: [1, 7, 6, 7], lead: '1.1.3.1.5.4.3.1.7.7.9.7.5.....7.6.6.8.6.5.4.3.4.5...7...8-------', bass: '11511151', drums: 'xhShxkSh', voice: 'lead', level: 0.95 },
  race2: { bpm: 160, root: 47, minor: true, chords: [1, 1, 4, 5], lead: '8..7..5.8..7..5.8.9.8.7.5-......8..6..4.8..6..4.9.8.7.6.7-......', bass: '1.11.131', drums: 'xhSxkhSh', voice: 'lead', level: 0.95 },
  chase: { bpm: 144, root: 43, minor: true, chords: [1, 2, 1, 5], lead: '1.2.3...1.2.3...5.4.3.2.1.......2.3.4...2.3.4...7.6.5.4.5.......', bass: '1.5.1.5.', drums: 'k.S.kkS.', voice: 'organ' },
  final: { bpm: 158, root: 48, minor: true, chords: [1, 6, 3, 7], lead: '1.3.5.8-7.5.....6.8.6.5-3.......5.7.9-8.7.5.....7.8.9.7.8-------', bass: '11811181', drums: 'xhShxkSS', voice: 'lead', level: 1 },
}
const MAJ = [0, 2, 4, 5, 7, 9, 11], MIN = [0, 2, 3, 5, 7, 8, 10]
let playing = '', step = 0, nextAt = 0, timer = 0
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const deg = (s: Song, d: number, oct = 0) => { const sc = s.minor ? MIN : MAJ, i = d - 1; return hz(s.root + 12 * oct + 12 * Math.floor(i / 7) + sc[((i % 7) + 7) % 7]) }
function band(s: Song, i: number, t: number, len: number): void {
  const lv = s.level ?? 1, bar = Math.floor(i / 8), ch = s.chords[bar % s.chords.length], n = i % 8, L = s.lead.replace(/'/g, ''), c = L[i % L.length], every = Math.floor(i / L.length) % 3
  if (/\d/.test(c) && every !== 2) {
    let k = 1; while (L[(i + k) % L.length] === '-' && k < 8) k++
    const f = deg(s, +c, 2), d = len * k * 0.95
    if (s.voice === 'marimba') tone({ f, d: 0.42, g: 0.2 * lv, fm: [4, 0.9] }, musicBus, t); else if (s.voice === 'bell') tone({ f: f * 2, d: Math.max(0.9, d), g: 0.09 * lv, fm: [3.5, 0.7] }, musicBus, t)
    else if (s.voice === 'horn') { tone({ f, d: d + 0.08, type: 'sawtooth', g: 0.085 * lv, cut: 1500, attack: 0.03 }, musicBus, t); tone({ f: f * 1.004, d: d + 0.08, type: 'triangle', g: 0.09 * lv, attack: 0.03 }, musicBus, t) }
    else if (s.voice === 'organ') { tone({ f, d, type: 'square', g: 0.05 * lv, cut: 1900, attack: 0.012 }, musicBus, t); tone({ f: f * 2, d, g: 0.05 * lv }, musicBus, t) } else tone({ f, d, type: 'sawtooth', g: 0.085 * lv, cut: 2300, fm: [1, 0.4], attack: 0.01 }, musicBus, t)
  }
  const b = s.bass[n]; if (/\d/.test(b)) { let k = 1; while (s.bass[(n + k) % 8] === '-' && n + k < 8) k++; tone({ f: deg(s, ch + +b - 1, 0), d: len * k * 0.9 + 0.06, type: 'triangle', g: 0.3 * lv }, musicBus, t); tone({ f: deg(s, ch + +b - 1, 0), d: 0.13, type: 'sawtooth', g: 0.06 * lv, cut: 600 }, musicBus, t) }
  if (n === 2 || n === 6 || (every === 2 && n % 2 === 0)) for (const k of [0, 2, 4]) tone({ f: deg(s, ch + k, 1), d: every === 2 ? 0.4 : 0.17, type: 'triangle', g: 0.055 * lv, fm: [2, 0.3] }, musicBus, t)
  const d = s.drums[n]; if ('kx'.includes(d)) tone({ f: 130, to: 42, d: 0.17, g: 0.42 * lv }, musicBus, t); if ('sS'.includes(d)) { noise(0.13, 0.15 * lv, 1900, {}, musicBus, t); tone({ f: 210, to: 140, d: 0.07, type: 'triangle', g: 0.14 * lv }, musicBus, t) } if ('hxS'.includes(d)) noise(0.035, 0.055 * lv, 7200, { type: 'highpass' }, musicBus, t)
}
export function playMusic(name: string): void {
  if (name === playing) return; playing = name; step = 0; nextAt = 0
  if (!timer) timer = window.setInterval(() => {
    const s = SONGS[playing]; if (!ctx || !s || ctx.state !== 'running' || muted) { nextAt = 0; return }
    if (!nextAt || nextAt < ctx.currentTime - 0.3) nextAt = ctx.currentTime + 0.08
    const len = 30 / s.bpm; while (nextAt < ctx.currentTime + 0.25) { band(s, step, nextAt + (step % 2 ? len * (s.swing ?? 0) : 0), len); step++; nextAt += len }
  }, 60)
}

// ---------------------------------------------------------------- engine note for races
let eng: { a: OscillatorNode; b: OscillatorNode; g: GainNode; f: BiquadFilterNode } | null = null
export function startEngine(): void {
  if (!ctx || eng) return
  const a = ctx.createOscillator(), b = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter(); a.type = 'sawtooth'; b.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0.0001; a.connect(f); b.connect(f); f.connect(g); g.connect(sfxBus); a.start(); b.start(); eng = { a, b, g, f }
}
export function engine(speed: number, boost: boolean, air: boolean): void { if (!eng || !ctx) return; const t = ctx.currentTime, f = 44 + speed * 78 + (boost ? 24 : 0) + (air ? 26 : 0); eng.a.frequency.setTargetAtTime(f, t, 0.07); eng.b.frequency.setTargetAtTime(f * 0.502, t, 0.07); eng.f.frequency.setTargetAtTime(340 + speed * 620 + (boost ? 700 : 0), t, 0.1); eng.g.gain.setTargetAtTime(0.03 + speed * 0.022, t, 0.1) }
export function stopEngine(): void { if (!eng || !ctx) return; const e = eng; eng = null; e.g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.08); window.setTimeout(() => { e.a.stop(); e.b.stop() }, 400) }
