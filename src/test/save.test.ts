import { beforeEach, describe, expect, it } from 'vitest'
import { createNewSave, DYLAN_PRESET } from '../game/defaults'
import { deleteSlot, firstEmptySlot, listSlots, loadSlot, saveSlot } from '../save/storage'

function memoryStore() {
  const data = new Map<string, string>()
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value)
    },
    removeItem: (key: string) => {
      data.delete(key)
    },
  }
}

describe('multi-slot save system', () => {
  let store: ReturnType<typeof memoryStore>

  beforeEach(() => {
    store = memoryStore()
  })

  it('starts with four empty slots', () => {
    const slots = listSlots(store)
    expect(slots).toHaveLength(4)
    expect(slots.every((s) => s.empty)).toBe(true)
    expect(firstEmptySlot(store)).toBe(0)
  })

  it('saves and loads a racer profile', () => {
    const save = createNewSave(1, { ...DYLAN_PRESET, name: 'Maya' })
    saveSlot(save, store)
    const loaded = loadSlot(1, store)
    expect(loaded?.racer.name).toBe('Maya')
    expect(loaded?.chapter).toBe(1)
    expect(loaded?.room).toBe('garage')
    expect(listSlots(store)[1].empty).toBe(false)
  })

  it('keeps older four-room saves loadable', () => {
    const save = createNewSave(0, DYLAN_PRESET)
    save.chapter = 3
    save.room = 'arena'
    saveSlot(save, store)
    expect(loadSlot(0, store)?.room).toBe('arena')
  })

  it('keeps slots independent and can delete one', () => {
    saveSlot(createNewSave(0, DYLAN_PRESET), store)
    saveSlot(createNewSave(2, { ...DYLAN_PRESET, name: 'Sam' }), store)
    deleteSlot(0, store)
    expect(loadSlot(0, store)).toBeNull()
    expect(loadSlot(2, store)?.racer.name).toBe('Sam')
  })
})
