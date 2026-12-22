import type { SpeakerId } from '../types'
import { assetUrl } from '../data/assets'
import { audio, duck, playVoice } from './audio'
import recorded from './clips.json'

/** Recorded lines: speaker, then the words in small letters, then the clip. Made by tools/voice. */
const CLIPS = recorded as unknown as Record<string, Record<string, string>>
let muted = false, racer = 'Racer', current: { done: () => void } | null = null

/** Tell the cast who is playing. */
export function callRacer(name: string): void { racer = name.trim() || 'Racer' }
/** Lines are written with {n} for the racer's first name and {full} for the whole name. */
export function withName(line: string): string { return line.replaceAll('{n}', racer.split(' ')[0]).replaceAll('{full}', racer) }
/** The recording of a line. A name nobody has recorded gets the version of the line that works without one. */
export function clipFor(who: SpeakerId, line: string): string | null {
  const mine = CLIPS[who], id = mine?.[withName(line).toLowerCase()] ?? mine?.[line.toLowerCase()]
  return id ? `voice/${who}-${id}.mp3` : null
}

const shelf = new Map<string, Promise<AudioBuffer | null>>()
function load(url: string): Promise<AudioBuffer | null> {
  const ctx = audio(); if (!ctx) return Promise.resolve(null)
  const p = shelf.get(url) ?? fetch(assetUrl(url)).then((r) => { if (!r.ok) throw new Error(`${r.status}`); return r.arrayBuffer() }).then((b) => ctx.decodeAudioData(b)).catch(() => { shelf.delete(url); return null })
  shelf.delete(url); shelf.set(url, p); if (shelf.size > 64) shelf.delete(shelf.keys().next().value!)
  return p
}
/** Fetch lines that are about to be said, so nobody pauses before talking. */
export function preload(lines: [SpeakerId, string][]): void { if (!muted) for (const [who, line] of lines) { const url = clipFor(who, line); if (url) void load(url) } }

export function setSpeechMuted(v: boolean): void { muted = v; if (v) window.speechSynthesis?.cancel() }

/** Says a line and resolves when it ends. Plays the recording if there is one, otherwise the device's own voice, otherwise waits about as long as the line would take. */
export function speak(who: SpeakerId, line: string): Promise<void> {
  hush(); const text = withName(line), est = 700 + text.length * 62
  return new Promise((ok) => {
    let timer = 0, stop: (() => void) | null = null, begun = false
    const me = { done: () => { window.clearTimeout(timer); const s = stop; stop = null; s?.(); if (current === me) { current = null; duck(false) } ok() } }, after = (ms: number) => { window.clearTimeout(timer); timer = window.setTimeout(me.done, ms) }
    current = me; duck(true); if (muted) return after(est)
    const device = () => { if (begun || current !== me) return; begun = true; deviceVoice(who, text, est, me.done, after, () => current === me) }
    const url = clipFor(who, line); if (!url || !audio()) return device()
    // a slow connection must never hold up the story
    timer = window.setTimeout(device, 2500)
    void load(url).then((clip) => { if (begun || current !== me) return; if (!clip) return device(); begun = true; stop = playVoice(clip, me.done); after(clip.duration * 1000 + 900) })
  })
}
/** Stop talking right now (used when a player taps to move on). */
export function hush(): void { const c = current; current = null; try { window.speechSynthesis?.cancel() } catch { /* no voice on this device */ } duck(false); c?.done() }

// ---------------------------------------------------------------- the device's own voice: only for lines with no recording
const VOICE: Record<SpeakerId, { pitch: number; rate: number; man: boolean }> = {
  hero: { pitch: 1.35, rate: 1, man: false }, sparky: { pitch: 0.9, rate: 0.95, man: true }, bolt: { pitch: 1.25, rate: 1.05, man: true }, ziggy: { pitch: 1.25, rate: 1.1, man: false }, viper: { pitch: 0.95, rate: 0.98, man: true },
  rex: { pitch: 0.6, rate: 0.8, man: true }, truck: { pitch: 0.65, rate: 0.88, man: true }, announcer: { pitch: 1, rate: 1.05, man: true }, narrator: { pitch: 1.05, rate: 0.98, man: false },
}
const MEN = /\b(Guy|Christopher|Eric|Roger|Andrew|Brian|Aaron|Evan|Nathan|Tom|Alex|Daniel|Arthur|David|Mark|Google UK English Male)\b/, WOMEN = /\b(Aria|Jenny|Ava|Emma|Ana|Michelle|Zoe|Allison|Samantha|Karen|Moira|Zira|Google US English|Google UK English Female)\b/
function voiceFor(man: boolean): SpeechSynthesisVoice | null {
  const all = window.speechSynthesis?.getVoices?.() ?? [], en = all.filter((v) => /^en/i.test(v.lang)), pool = en.length ? en : all
  // the lifelike ones say so in their name
  const score = (v: SpeechSynthesisVoice) => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 8 : 0) + ((man ? MEN : WOMEN).test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 1 : 0) + (v.lang === 'en-US' ? 1 : 0)
  return pool.length ? pool.reduce((a, b) => (score(b) > score(a) ? b : a)) : null
}
function deviceVoice(who: SpeakerId, text: string, est: number, done: () => void, after: (ms: number) => void, mine: () => boolean): void {
  const synth = window.speechSynthesis; if (!synth || typeof SpeechSynthesisUtterance === 'undefined') return after(est)
  const u = new SpeechSynthesisUtterance(text), c = VOICE[who], v = voiceFor(c.man); if (v) { u.voice = v; u.lang = v.lang } u.pitch = c.pitch; u.rate = c.rate; let began = false
  u.onstart = () => { began = true }; u.onend = done; u.onerror = () => { if (mine()) after(began ? 0 : est) }
  // some phones drop the end event: never let the story hang on it
  after(est * 2.2 + 2500); window.setTimeout(() => { if (!began && mine() && !synth.speaking) after(est) }, 900)
  synth.speak(u)
}
