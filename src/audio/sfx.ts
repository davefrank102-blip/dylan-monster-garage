let ctx: AudioContext | null = null
let muted = false
let engineOsc: OscillatorNode | null = null
let engineGain: GainNode | null = null

export function setSfxMuted(value: boolean): void {
  muted = value
  if (muted) stopEngine()
}

export function isSfxMuted(): boolean {
  return muted
}

export async function unlockAudio(): Promise<void> {
  const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!AudioCtx) return
  if (!ctx) ctx = new AudioCtx()
  if (ctx.state === 'suspended') await ctx.resume()
}

function audio(): AudioContext | null {
  return ctx
}

function beep(freq: number, duration: number, type: OscillatorType, gain = 0.08, slide?: number): void {
  if (muted || !ctx) return
  const osc = ctx.createOscillator()
  const g = ctx.createGain()
  osc.type = type
  osc.frequency.value = freq
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), ctx.currentTime + duration)
  g.gain.value = gain
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  osc.connect(g)
  g.connect(ctx.destination)
  osc.start()
  osc.stop(ctx.currentTime + duration)
}

function noise(duration: number, gain = 0.08, filterFreq = 800): void {
  if (muted || !ctx) return
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < data.length; i += 1) data[i] = Math.random() * 2 - 1
  const src = ctx.createBufferSource()
  src.buffer = buffer
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = filterFreq
  const g = ctx.createGain()
  g.gain.value = gain
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration)
  src.connect(filter)
  filter.connect(g)
  g.connect(ctx.destination)
  src.start()
}

export function playSfx(name: string): void {
  if (muted) return
  void unlockAudio()
  switch (name) {
    case 'sparkle':
      beep(880, 0.12, 'sine', 0.07)
      beep(1320, 0.16, 'triangle', 0.05)
      break
    case 'clank':
      beep(180, 0.08, 'square', 0.06)
      beep(90, 0.12, 'square', 0.05)
      break
    case 'horn':
      beep(420, 0.18, 'square', 0.07)
      beep(520, 0.22, 'square', 0.06)
      break
    case 'yawn':
      beep(240, 0.5, 'sine', 0.05, 90)
      break
    case 'beep':
      beep(980, 0.08, 'square', 0.05)
      beep(1240, 0.08, 'square', 0.04)
      break
    case 'turbo':
      noise(0.35, 0.1, 1400)
      beep(220, 0.3, 'sawtooth', 0.04, 640)
      break
    case 'star':
      beep(1200, 0.1, 'triangle', 0.06)
      beep(1600, 0.12, 'sine', 0.05)
      break
    case 'chomp':
      noise(0.18, 0.12, 300)
      beep(80, 0.16, 'square', 0.06)
      break
    case 'cheer':
      noise(0.6, 0.08, 900)
      beep(523, 0.2, 'triangle', 0.05)
      beep(659, 0.25, 'triangle', 0.05)
      beep(784, 0.3, 'triangle', 0.05)
      break
    case 'fireworks':
      noise(0.25, 0.1, 600)
      beep(300, 0.2, 'sawtooth', 0.04, 80)
      setTimeout(() => noise(0.3, 0.09, 1200), 180)
      setTimeout(() => beep(500, 0.18, 'triangle', 0.05, 120), 320)
      break
    case 'save':
      beep(660, 0.1, 'sine', 0.06)
      beep(880, 0.14, 'sine', 0.05)
      break
    case 'tap':
      beep(640, 0.05, 'triangle', 0.04)
      break
    default:
      beep(500, 0.06, 'triangle', 0.03)
  }
}

export function startEngine(): void {
  if (muted || !ctx || engineOsc) return
  engineOsc = ctx.createOscillator()
  engineGain = ctx.createGain()
  engineOsc.type = 'sawtooth'
  engineOsc.frequency.value = 70
  engineGain.gain.value = 0.025
  engineOsc.connect(engineGain)
  engineGain.connect(ctx.destination)
  engineOsc.start()
}

export function setEnginePitch(speed: number): void {
  if (!engineOsc || !ctx) return
  engineOsc.frequency.setTargetAtTime(60 + speed * 0.18, ctx.currentTime, 0.08)
}

export function stopEngine(): void {
  try {
    engineOsc?.stop()
  } catch {
    /* already stopped */
  }
  engineOsc = null
  engineGain = null
}

export function getAudioContext(): AudioContext | null {
  return audio()
}
