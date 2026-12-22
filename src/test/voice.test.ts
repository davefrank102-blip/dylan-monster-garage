import { describe, expect, it } from 'vitest'
import { existsSync, readdirSync } from 'node:fs'
import { BODY_COLORS, DYLAN_PRESET, HAIR_COLORS, HAIR_STYLES, HELMET_COLORS, JACKET_COLORS, PATTERNS, RACE_NUMBERS, SKIN_TONES, SPOILERS, VISOR_COLORS, WHEELS, createNewSave } from '../game/defaults'
import { castIn, ITEM_ART, ITEM_NAME, propsIn, ROOMS, spotsIn } from '../story/rooms'
import { CARD, goal, opening, tap, useItem, type Step } from '../story/script'
import { saveAtAct } from '../save/storage'
import { callRacer, clipFor } from '../audio/speech'
import recorded from '../audio/clips.json'
import type { ActNo, GameSave, ItemId, RoomId, SpeakerId } from '../types'

/** Every line in a piece of script, including the ones behind each answer. */
function said(steps: Step[]): [SpeakerId, string][] {
  return steps.flatMap((q) => (q[0] === 'say' ? [[q[1], q[2]] as [SpeakerId, string]] : q[0] === 'ask' ? q[1].flatMap((o) => [['narrator', o.say] as [SpeakerId, string], ...said(o.then)]) : []))
}
/** Each act with the story at its start, half done and nearly done, so every branch of the script gets walked. */
function moments(): GameSave[] {
  const flags = ['metBolt', 'armFixed', 'wheelOn', 'carDone', 'rexAwake', 'truckAsked', 'truckHappy', 'gotTurbo', 'gotGlasses', 'charged', 'turboIn', 'viperTalk', 'gotGear', 'gearsFixed', 'cupFixed', 'viperOk', 'pitDone'], out: GameSave[] = []
  for (const a of [1, 2, 3, 4, 5] as ActNo[]) for (let n = 0; n <= flags.length; n++) for (const full of [false, true]) { const s = saveAtAct(createNewSave(0, DYLAN_PRESET), a); out.push({ ...s, inventory: full ? (Object.keys(ITEM_ART) as ItemId[]) : s.inventory, flags: { ...s.flags, ...Object.fromEntries(flags.slice(0, n).map((f) => [f, true])) } }) }
  return out
}

describe('the voices', () => {
  it('have a recording for every line of the story, for Dylan and for anybody else', () => {
    const lines = new Map<string, [SpeakerId, string]>(), add = (l: [SpeakerId, string][]) => l.forEach((q) => lines.set(q.join('|'), q))
    CARD.slice(1).forEach(([a, b]) => add([['narrator', `${a}. ${b}!`]])); Object.values(ITEM_NAME).forEach((t) => add([['hero', `I have ${t}!`]]))
    for (const s of moments()) { add(said(opening(s))); add([['sparky', goal(s).say]]); for (const room of Object.keys(ROOMS) as RoomId[]) { const at = { ...s, room }; for (const q of [...spotsIn(at).filter((k) => !k.exit), ...propsIn(at), ...castIn(at)]) { add(said(tap(at, q.id))); add(said(useItem(at, 'map', q.id))) } } }
    expect(lines.size).toBeGreaterThan(190)
    for (const name of ['Dylan Frank', 'dylan', 'Zoe Q']) { callRacer(name); for (const [who, line] of lines.values()) expect(clipFor(who, line), `${who}: ${line}`).toBeTruthy() }
  })
  it('say Dylan\'s name, and leave the name out for a racer nobody has recorded', () => {
    callRacer('Dylan Frank'); const his = clipFor('ziggy', '{n}! {n}! {n}!'); callRacer('Zoe Q'); const hers = clipFor('ziggy', '{n}! {n}! {n}!'); expect(his).toBeTruthy(); expect(hers).toBeTruthy(); expect(his).not.toBe(hers)
  })
  it('read out every choice when making a racer or a car', () => {
    for (const o of [...SKIN_TONES, ...HAIR_STYLES, ...HAIR_COLORS, ...JACKET_COLORS, ...HELMET_COLORS, ...VISOR_COLORS, ...BODY_COLORS, ...PATTERNS, ...SPOILERS, ...WHEELS]) expect(clipFor('narrator', o.label), o.label).toBeTruthy()
    for (const n of RACE_NUMBERS) expect(clipFor('narrator', `Number ${n}!`)).toBeTruthy()
  })
  it('match the files on disk exactly: none missing, none left over', () => {
    const named = new Set(Object.entries(recorded as Record<string, Record<string, string>>).flatMap(([who, m]) => Object.values(m).map((id) => `${who}-${id}.mp3`)))
    for (const f of named) expect(existsSync(`public/voice/${f}`), f).toBe(true); expect(readdirSync('public/voice').filter((f) => !named.has(f))).toEqual([])
  })
})
