import { describe, expect, it } from 'vitest'
import { DEFAULT_CAR, DYLAN_PRESET, HAIR_STYLES, createNewSave } from '../game/defaults'
import { deleteSlot, listSlots, loadSlot, saveSlot, type KeyValueStore } from '../save/storage'
import { HAIR, RIGS } from '../stage/rigs'
import { STORAGE_KEY } from '../types'

function shelf(init: Record<string, string> = {}): KeyValueStore { const m = new Map(Object.entries(init)); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: (k) => void m.delete(k) } }

describe('saves', () => {
  it('keeps four racers apart', () => {
    const s = shelf(); saveSlot(createNewSave(0, DYLAN_PRESET), s); saveSlot(createNewSave(2, { ...DYLAN_PRESET, name: 'Riley', hairStyle: 'ponytail' }), s)
    expect(listSlots(s).map((x) => x.empty)).toEqual([false, true, false, true]); expect(loadSlot(2, s)?.racer.name).toBe('Riley'); deleteSlot(0, s); expect(loadSlot(0, s)).toBeNull(); expect(loadSlot(2, s)?.racer.hairStyle).toBe('ponytail')
  })
  it('carries racers over from the first version of the game', () => {
    const old = { version: 1, slot: 0, racer: { ...DYLAN_PRESET, hairColor: 'blonde' }, car: { ...DEFAULT_CAR, bodyColor: 'neon-lime' }, chapter: 3, room: 'sharkBay', inventory: ['trophy1', 'trophy2'], flags: { metSparky: true, race2Done: true, champion: false }, upgrades: {}, trophyPieces: 2, neverFail: true, muted: false, updatedAt: 5 }
    const s = loadSlot(0, shelf({ [STORAGE_KEY]: JSON.stringify([old, null, null, null]) }))!; expect(s.version).toBe(2); expect(s.act).toBe(3); expect(s.racer.hairColor).toBe('blonde'); expect(s.car.bodyColor).toBe('neon-lime'); expect(s.inventory).toEqual(['cup1', 'cup2', 'glasses'])
  })
  it('turns an old champion into a new one', () => { const s = loadSlot(0, shelf({ [STORAGE_KEY]: JSON.stringify([{ version: 1, slot: 0, racer: DYLAN_PRESET, chapter: 4, flags: { champion: true } }]) }))!; expect(s.act).toBe(5) })
  it('shrugs off a damaged save', () => { expect(listSlots(shelf({ [STORAGE_KEY]: '{oops' })).every((x) => x.empty)).toBe(true) })
})
describe('the painted hero', () => {
  it('has artwork for every hairstyle on offer', () => { for (const h of HAIR_STYLES) { expect(HAIR[h.id]).toBeDefined(); for (const l of HAIR[h.id]) expect(RIGS.hero.rects[l]).toBeDefined() } })
  it('has a painted piece for every moving part', () => { for (const r of Object.values(RIGS)) for (const l of r.layers) { expect(r.rects[l.name], `${r.id} ${l.name}`).toBeDefined(); for (const b of l.bone ? [l.bone] : l.skin!.map((k) => k.bone)) expect(r.bones[b], `${r.id} ${b}`).toBeDefined() } })
})
