import { ACTIVE_SLOT_KEY, SAVE_SLOT_COUNT, STORAGE_KEY, type ActNo, type GameSave, type RoomId, type SlotSummary } from '../types'
import { DEFAULT_CAR, DYLAN_PRESET, EMPTY_UPGRADES } from '../game/defaults'

export interface KeyValueStore { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void }
const memory = new Map<string, string>()
const fallback: KeyValueStore = { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => void memory.set(k, v), removeItem: (k) => void memory.delete(k) }
function defaultStore(): KeyValueStore { try { const s = globalThis.localStorage; s.getItem(STORAGE_KEY); return s } catch { return fallback } }

const ROOMS: RoomId[] = ['garage', 'locker', 'paint', 'dyno', 'bay', 'arena', 'hall', 'podium']
const HOME: Record<ActNo, RoomId> = { 1: 'garage', 2: 'paint', 3: 'garage', 4: 'hall', 5: 'podium' }
/** Everything a player must already have done to start an act. */
export const DONE_BEFORE: Record<ActNo, string[]> = (() => {
  const a = ['intro', 'metBolt', 'gotWrench', 'armFixed', 'wheelOn', 'carDone', 'gotKey', 'triedRex', 'rexAwake'], b = ['a2', 'truckAsked', 'gotPaddle', 'truckHappy', 'gotTurbo', 'gotGlasses', 'charged', 'turboIn'], c = ['a3', 'viperTalk', 'gotMap', 'gotGear', 'gearsFixed', 'race3', 'nest'], d = ['a4', 'cupFixed', 'viperOk', 'pitDone', 'race4']
  return { 1: [], 2: a, 3: [...a, ...b], 4: [...a, ...b, ...c], 5: [...a, ...b, ...c, ...d] }
})()
/** A save placed at the first moment of an act. */
export function saveAtAct(s: GameSave, act: ActNo): GameSave {
  return {
    ...s, act, room: HOME[act], flags: Object.fromEntries(DONE_BEFORE[act].map((k) => [k, true])),
    inventory: act === 2 ? ['cup1'] : act === 3 ? ['cup1', 'cup2', 'glasses'] : act === 4 ? ['cup1', 'cup2', 'cup3', 'map'] : act === 5 ? ['cup', 'map'] : [], clues: act === 1 ? [] : act === 2 ? ['footprint'] : ['footprint', 'bite', 'glitter'],
    upgrades: { gripWheels: act > 1, turbo: act > 2, sparkleSpeed: act > 2, stuntWings: act > 3 },
  }
}

type AnySave = Omit<Partial<GameSave>, 'version'> & { version?: number; chapter?: number; flags?: Record<string, boolean> }
/** Accepts saves from the first version of the game: the racer, the car and the chapter carry over. */
export function normalizeSave(raw: unknown, slot: number): GameSave | null {
  if (!raw || typeof raw !== 'object') return null
  const r = raw as AnySave; if (r.version !== 1 && r.version !== 2) return null
  const base: GameSave = { version: 2, slot, racer: { ...DYLAN_PRESET, ...r.racer }, car: { ...DEFAULT_CAR, ...r.car }, act: 1, room: 'garage', inventory: [], clues: [], flags: {}, upgrades: { ...EMPTY_UPGRADES }, neverFail: r.neverFail ?? true, muted: r.muted ?? false, updatedAt: r.updatedAt ?? 0 }
  if (r.version === 1) return saveAtAct(base, (r.flags?.champion ? 5 : Math.min(4, Math.max(1, r.chapter ?? 1))) as ActNo)
  const act = ([1, 2, 3, 4, 5].includes(r.act as number) ? r.act : 1) as ActNo
  return { ...base, act, room: ROOMS.includes(r.room as RoomId) ? (r.room as RoomId) : HOME[act], inventory: r.inventory ?? [], clues: r.clues ?? [], flags: r.flags ?? {}, upgrades: { ...EMPTY_UPGRADES, ...r.upgrades } }
}
export function loadAllSaves(store: KeyValueStore = defaultStore()): (GameSave | null)[] {
  const empty = Array.from({ length: SAVE_SLOT_COUNT }, () => null as GameSave | null)
  try { const p: unknown = JSON.parse(store.getItem(STORAGE_KEY) ?? 'null'); return Array.isArray(p) ? empty.map((_, i) => normalizeSave(p[i], i)) : empty } catch { return empty }
}
export const listSlots = (store: KeyValueStore = defaultStore()): SlotSummary[] => loadAllSaves(store).map((save, slot) => ({ slot, empty: !save, save: save ?? undefined }))
export const loadSlot = (slot: number, store: KeyValueStore = defaultStore()): GameSave | null => loadAllSaves(store)[slot] ?? null
function write(slots: (GameSave | null)[], store: KeyValueStore) { try { store.setItem(STORAGE_KEY, JSON.stringify(slots)) } catch { fallback.setItem(STORAGE_KEY, JSON.stringify(slots)) } }
export function saveSlot(save: GameSave, store: KeyValueStore = defaultStore()): GameSave {
  const slots = loadAllSaves(store), next: GameSave = { ...save, updatedAt: Date.now() }; slots[save.slot] = next; write(slots, store)
  try { store.setItem(ACTIVE_SLOT_KEY, String(save.slot)) } catch { /* private browsing */ } return next
}
export function deleteSlot(slot: number, store: KeyValueStore = defaultStore()): void { const slots = loadAllSaves(store); if (slot < 0 || slot >= SAVE_SLOT_COUNT) return; slots[slot] = null; write(slots, store); if (store.getItem(ACTIVE_SLOT_KEY) === String(slot)) store.removeItem(ACTIVE_SLOT_KEY) }
export const cloneSave = (s: GameSave): GameSave => JSON.parse(JSON.stringify(s)) as GameSave
