import { SAVE_SLOT_COUNT, STORAGE_KEY, ACTIVE_SLOT_KEY, type GameSave, type SlotSummary } from '../types'
import { defaultRoomForChapter, isRoomId } from '../data/rooms'

export interface KeyValueStore {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

function defaultStore(): KeyValueStore {
  return globalThis.localStorage
}

export function loadAllSaves(store: KeyValueStore = defaultStore()): (GameSave | null)[] {
  const raw = store.getItem(STORAGE_KEY)
  const slots: (GameSave | null)[] = Array.from({ length: SAVE_SLOT_COUNT }, () => null)
  if (!raw) return slots
  try {
    const parsed = JSON.parse(raw) as unknown
    if (!Array.isArray(parsed)) return slots
    for (let i = 0; i < SAVE_SLOT_COUNT; i += 1) {
      const entry = parsed[i]
      if (entry && typeof entry === 'object' && (entry as GameSave).version === 1) {
        slots[i] = normalizeSave(entry as GameSave)
      }
    }
  } catch {
    return slots
  }
  return slots
}

export function listSlots(store: KeyValueStore = defaultStore()): SlotSummary[] {
  return loadAllSaves(store).map((save, slot) => ({
    slot,
    empty: !save,
    save: save ?? undefined,
  }))
}

export function loadSlot(slot: number, store: KeyValueStore = defaultStore()): GameSave | null {
  if (slot < 0 || slot >= SAVE_SLOT_COUNT) return null
  return loadAllSaves(store)[slot]
}

export function saveSlot(save: GameSave, store: KeyValueStore = defaultStore()): GameSave {
  const slots = loadAllSaves(store)
  const next: GameSave = { ...save, updatedAt: Date.now(), version: 1 }
  slots[save.slot] = next
  store.setItem(STORAGE_KEY, JSON.stringify(slots))
  store.setItem(ACTIVE_SLOT_KEY, String(save.slot))
  return next
}

export function deleteSlot(slot: number, store: KeyValueStore = defaultStore()): void {
  const slots = loadAllSaves(store)
  if (slot < 0 || slot >= SAVE_SLOT_COUNT) return
  slots[slot] = null
  store.setItem(STORAGE_KEY, JSON.stringify(slots))
  const active = store.getItem(ACTIVE_SLOT_KEY)
  if (active === String(slot)) store.removeItem(ACTIVE_SLOT_KEY)
}

export function getActiveSlot(store: KeyValueStore = defaultStore()): number | null {
  const raw = store.getItem(ACTIVE_SLOT_KEY)
  if (raw == null) return null
  const slot = Number(raw)
  if (!Number.isInteger(slot) || slot < 0 || slot >= SAVE_SLOT_COUNT) return null
  return loadSlot(slot, store) ? slot : null
}

export function firstEmptySlot(store: KeyValueStore = defaultStore()): number | null {
  const slots = loadAllSaves(store)
  const index = slots.findIndex((s) => !s)
  return index >= 0 ? index : null
}

export function cloneSave(save: GameSave): GameSave {
  return JSON.parse(JSON.stringify(save)) as GameSave
}

export function normalizeSave(save: GameSave): GameSave {
  const room = typeof save.room === 'string' && isRoomId(save.room) ? save.room : defaultRoomForChapter(save.chapter)
  return { ...save, room }
}
