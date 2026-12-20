import type { SpeakerId } from '../types'
import { playSfx } from './sfx'

export interface SpeakOptions {
  speaker: SpeakerId
  text: string
  muted?: boolean
}

let lastLine: SpeakOptions | null = null
let muted = false

const TUNING: Record<SpeakerId, { pitch: number; rate: number; prefer: string[] }> = {
  player: { pitch: 1.45, rate: 1.08, prefer: ['Samantha', 'Google UK English Female', 'Karen'] },
  sparky: { pitch: 0.7, rate: 0.88, prefer: ['Daniel', 'Google UK English Male', 'Fred'] },
  bolt: { pitch: 1.75, rate: 1.28, prefer: ['Zarvox', 'Google US English', 'Alex'] },
  ziggy: { pitch: 1.28, rate: 1.14, prefer: ['Junior', 'Google UK English Male', 'Alex'] },
  viper: { pitch: 0.95, rate: 0.96, prefer: ['Daniel', 'Alex', 'Google US English'] },
  announcer: { pitch: 0.58, rate: 0.9, prefer: ['Fred', 'Daniel', 'Google UK English Male'] },
  narrator: { pitch: 1.05, rate: 1.0, prefer: ['Samantha', 'Google US English', 'Alex'] },
}

export function setSpeechMuted(value: boolean): void {
  muted = value
  if (muted) window.speechSynthesis?.cancel()
}

export function isSpeechMuted(): boolean {
  return muted
}

export function getLastLine(): SpeakOptions | null {
  return lastLine
}

function pickVoice(speaker: SpeakerId): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis?.getVoices?.() ?? []
  if (!voices.length) return null
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith('en'))
  const pool = english.length ? english : voices
  for (const name of TUNING[speaker].prefer) {
    const found = pool.find((v) => v.name.includes(name))
    if (found) return found
  }
  if (speaker === 'sparky' || speaker === 'announcer' || speaker === 'viper') {
    return pool.find((v) => /male|daniel|fred|david/i.test(v.name)) ?? pool[0]
  }
  return pool.find((v) => /female|samantha|karen|zira/i.test(v.name)) ?? pool[0]
}

export function speak(options: SpeakOptions): Promise<void> {
  lastLine = options
  if (muted || options.muted) return Promise.resolve()
  if (typeof window === 'undefined' || !window.speechSynthesis) return Promise.resolve()

  if (options.speaker === 'bolt') playSfx('beep')

  window.speechSynthesis.cancel()
  return new Promise((resolve) => {
    const utter = new SpeechSynthesisUtterance(options.text)
    const tune = TUNING[options.speaker]
    utter.pitch = tune.pitch
    utter.rate = tune.rate
    utter.volume = 1
    const voice = pickVoice(options.speaker)
    if (voice) utter.voice = voice
    utter.onend = () => resolve()
    utter.onerror = () => resolve()
    window.speechSynthesis.speak(utter)
  })
}

export async function speakQueue(lines: SpeakOptions[]): Promise<void> {
  for (const line of lines) {
    await speak(line)
  }
}

export function repeatLast(): Promise<void> {
  if (!lastLine) return speak({ speaker: 'narrator', text: 'Nothing to repeat yet!' })
  return speak(lastLine)
}

export function stopSpeech(): void {
  window.speechSynthesis?.cancel()
}
