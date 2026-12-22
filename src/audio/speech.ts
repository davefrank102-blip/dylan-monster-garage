import type { SpeakerId } from '../types'
import { duck } from './audio'

let muted = false, current: { done: () => void } | null = null
const VOICE: Record<SpeakerId, { pitch: number; rate: number; like: string[]; man: boolean }> = {
  hero: { pitch: 1.5, rate: 1.04, like: ['Ivy', 'Junior', 'Ana', 'Samantha', 'Google US English', 'Karen', 'Aria', 'Zira'], man: false },
  sparky: { pitch: 0.78, rate: 0.95, like: ['Ralph', 'Roger', 'Guy', 'Daniel', 'Arthur', 'Google UK English Male', 'David', 'Fred'], man: true },
  bolt: { pitch: 1.8, rate: 1.12, like: ['Zarvox', 'Google US English', 'Trinoids', 'Mark', 'Alex', 'Samantha'], man: true },
  ziggy: { pitch: 1.35, rate: 1.16, like: ['Junior', 'Eric', 'Google UK English Female', 'Tessa', 'Alex', 'Moira', 'Jenny'], man: true },
  viper: { pitch: 0.95, rate: 0.98, like: ['Aaron', 'Christopher', 'Rishi', 'Alex', 'Google UK English Male', 'Daniel', 'Mark'], man: true },
  rex: { pitch: 0.2, rate: 0.7, like: ['Fred', 'Bahh', 'Google UK English Male', 'Daniel', 'David'], man: true },
  truck: { pitch: 0.4, rate: 0.84, like: ['Fred', 'Ralph', 'Google UK English Male', 'Daniel', 'David'], man: true },
  announcer: { pitch: 0.85, rate: 1.05, like: ['Google US English', 'Eddy', 'Andrew', 'Alex', 'Daniel', 'Guy', 'David'], man: true },
  narrator: { pitch: 1.05, rate: 0.98, like: ['Samantha', 'Ava', 'Jenny', 'Google US English', 'Karen', 'Zira'], man: false },
}
function voiceFor(who: SpeakerId): SpeechSynthesisVoice | null {
  const all = window.speechSynthesis?.getVoices?.() ?? [], en = all.filter((v) => /^en/i.test(v.lang)), pool = en.length ? en : all; if (!pool.length) return null
  for (const n of VOICE[who].like) { const hits = pool.filter((v) => v.name.includes(n)); if (hits.length) return hits.find((v) => /natural|enhanced|premium/i.test(v.name)) ?? hits[0] }
  return pool.find((v) => v.lang === 'en-US') ?? pool[0]
}
export function setSpeechMuted(v: boolean): void { muted = v; if (v) window.speechSynthesis?.cancel() }
/** Speaks a line and resolves when it ends. If the device has no voice, waits about as long as the line would take. */
export function speak(who: SpeakerId, text: string): Promise<void> {
  hush(); const est = 700 + text.length * 62
  return new Promise((ok) => {
    let timer = 0; const me = { done: () => { window.clearTimeout(timer); if (current === me) { current = null; duck(false) } ok() } }; current = me; duck(true)
    const synth = window.speechSynthesis; if (muted || !synth || typeof SpeechSynthesisUtterance === 'undefined') { timer = window.setTimeout(me.done, est); return }
    const u = new SpeechSynthesisUtterance(text), c = VOICE[who], v = voiceFor(who); if (v) { u.voice = v; u.lang = v.lang } u.pitch = c.pitch; u.rate = c.rate; let began = false
    u.onstart = () => { began = true }; u.onend = me.done; u.onerror = () => { window.clearTimeout(timer); timer = window.setTimeout(me.done, began ? 0 : est) }
    // some phones drop the end event: never let the story hang on it
    timer = window.setTimeout(me.done, est * 2.2 + 2500); window.setTimeout(() => { if (!began && current === me && !synth.speaking) { window.clearTimeout(timer); timer = window.setTimeout(me.done, est) } }, 900)
    synth.speak(u)
  })
}
/** Stop talking right now (used when a player taps to move on). */
export function hush(): void { const c = current; current = null; try { window.speechSynthesis?.cancel() } catch { /* no voice on this device */ } duck(false); c?.done() }
