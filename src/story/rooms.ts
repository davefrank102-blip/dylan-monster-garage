import type { Fx } from '../stage/gl'
import type { RigId } from '../stage/rigs'
import type { Ambient, Look } from '../stage/stage'
import { H, W } from '../stage/stage'
import type { GameSave, ItemId, RoomId } from '../types'

/** All room coordinates are percentages of the painting, so nothing drifts when the screen changes shape. */
export interface Spot {
  id: string; area: [number, number, number, number]; stand: [number, number]
  exit?: { to: RoomId; at: [number, number]; arrive: [number, number]; dir: 'l' | 'r' | 'u' }
  when?: (s: GameSave) => boolean
  /** tapping makes the painted object itself wobble */
  boing?: [number, number, number, number]; aim?: [number, number]
}
export interface PropDef { id: string; art: string; x: number; y: number; w: number; when: (s: GameSave) => boolean; float?: boolean; shine?: boolean; rot?: number; stand?: [number, number]; z?: number; shadow?: boolean }
export interface CastDef { id: RigId; x: number; y: number; flip?: boolean; when?: (s: GameSave) => boolean; asleep?: boolean; broken?: (s: GameSave) => boolean; sad?: (s: GameSave) => boolean }
export interface Room { id: RoomId; title: string; look: (s: GameSave) => Look; start: [number, number]; walk: [number, number, number, number]; spots: Spot[]; props: PropDef[]; cast: CastDef[]; noHero?: boolean; music: string }

const X = (v: number) => (v * W) / 100, Y = (v: number) => (v * H) / 100
const fx = (kind: Fx['kind'], x: number, y: number, rx: number, ry: number, amount: number, speed: number): Fx => ({ kind, x: X(x), y: Y(y), rx, ry, amount, speed })
const look = (bg: string, f: Fx[], ambient: Ambient, depth: [number, number], shade?: [number, number, number], bg2?: string): Look => ({ bg: `art/${bg}.webp`, bg2: bg2 && `art/${bg2}.webp`, fx: f, ambient, depth, shade })
const no = (k: string) => (s: GameSave) => !s.flags[k]
const has = (s: GameSave, i: ItemId) => s.inventory.includes(i)
const all = (...c: ((s: GameSave) => boolean)[]) => (s: GameSave) => c.every((k) => k(s))
const act = (a: number, b = 5) => (s: GameSave) => s.act >= a && s.act <= b
export const isNight = (s: GameSave) => s.act === 3 && !s.flags.race3

export const ROOMS: Record<RoomId, Room> = {
  garage: {
    id: 'garage', title: 'Garage Floor', start: [54, 90], walk: [39, 58, 98, 97], music: 'garage',
    look: (s) => look('bg-garage-floor', [...(s.flags.rexAwake ? [] : [fx(3, 73, 66, 215, 125, 0.035, 1.6)]), fx(5, 47, 20, 330, 330, 0.12, 0.7), fx(5, 88.5, 50, 130, 160, s.flags.rexAwake ? 0.4 : 0.1, 2.2)], 'dust', [0.5, 1], [1, 0.95, 0.88], 'bg-garage-open'),
    spots: [
      { id: 'toolbox', area: [0, 6, 23, 51], stand: [42, 84], boing: [10, 36, 175, 170], aim: [12, 38] },
      { id: 'bench', area: [0, 52, 37, 98], stand: [43, 88], boing: [18, 62, 230, 70] },
      { id: 'rexAsleep', area: [57, 50, 90, 81], stand: [54, 90], when: no('rexAwake'), boing: [73, 66, 210, 110], aim: [66, 63] },
      { id: 'gate', area: [80, 34, 100, 76], stand: [82, 90], boing: [89, 54, 120, 140], aim: [88.5, 54] },
      { id: 'toLocker', area: [36, 44, 52, 62], stand: [44, 62], exit: { to: 'locker', at: [44, 56], arrive: [90, 88], dir: 'u' } },
      { id: 'toHall', area: [53, 42, 68, 58], stand: [59, 62], exit: { to: 'hall', at: [60, 54], arrive: [10, 92], dir: 'u' }, when: act(4) },
      { id: 'toPaint', area: [91, 82, 100, 100], stand: [97, 93], exit: { to: 'paint', at: [95, 90], arrive: [9, 92], dir: 'r' } },
      { id: 'ramps', area: [16, 0, 92, 34], stand: [60, 92], boing: [55, 18, 420, 120] },
    ],
    props: [],
    cast: [{ id: 'sparky', x: 47, y: 84, when: (s) => s.act !== 4 && s.act !== 3 }, { id: 'sparky', x: 47, y: 84, when: all(act(3, 3)) }, { id: 'rex', x: 73, y: 84, when: (s) => !!s.flags.rexAwake && s.act !== 3 && s.act !== 4 }],
  },
  locker: {
    id: 'locker', title: 'Parts Locker', start: [88, 88], walk: [4, 62, 97, 97], music: 'locker',
    look: () => look('bg-parts-locker', [fx(5, 43, 10, 140, 120, 0.3, 1.3), fx(5, 73, 9, 140, 120, 0.3, 1.7), fx(5, 63, 28, 300, 160, 0.12, 0.9)], 'dust', [0.55, 1]),
    spots: [
      { id: 'tires', area: [0, 14, 21, 60], stand: [18, 78], boing: [9, 38, 170, 170], aim: [9, 40] },
      { id: 'wheels', area: [21, 18, 48, 42], stand: [38, 74], boing: [34, 28, 190, 90] },
      { id: 'tools', area: [48, 18, 80, 52], stand: [62, 74], boing: [64, 32, 180, 110] },
      { id: 'turbos', area: [80, 14, 100, 42], stand: [84, 78], boing: [90, 28, 150, 120] },
      { id: 'cans', area: [0, 3, 48, 14], stand: [38, 80], boing: [24, 11, 260, 50] },
      { id: 'toGarage', area: [90, 78, 100, 100], stand: [96, 90], exit: { to: 'garage', at: [95, 88], arrive: [46, 68], dir: 'r' } },
    ],
    props: [
      { id: 'windupKey', art: 'art/sprites/item-track-key.webp', x: 63, y: 37, w: 74, rot: 0.5, shine: true, shadow: false, stand: [63, 72], when: (s) => !!s.flags.armFixed && !s.flags.gotKey, z: 0 },
      { id: 'nestCup', art: 'art/items/glitter.webp', x: 14, y: 60, w: 84, shine: true, shadow: false, when: (s) => !!s.flags.race3 && !s.flags.nest, z: 0, stand: [24, 76] },
    ],
    cast: [{ id: 'bolt', x: 32, y: 85, broken: no('armFixed'), when: (s) => s.act < 4 || s.act === 5 }],
  },
  paint: {
    id: 'paint', title: 'Paint Bay', start: [12, 92], walk: [3, 86, 98, 97], music: 'paint',
    look: () => look('bg-paint-turbo-bay', [fx(5, 43, 6, 130, 110, 0.3, 1.4), fx(5, 62.5, 8, 130, 110, 0.3, 1.1), fx(5, 13, 26, 230, 170, 0.25, 2.3), fx(3, 78, 34, 300, 230, 0.008, 2.6)], 'dust', [0.55, 1]),
    spots: [
      { id: 'lift', area: [17, 58, 84, 86], stand: [30, 92], aim: [50, 62] },
      { id: 'truck', area: [54, 10, 100, 64], stand: [80, 91], boing: [78, 36, 300, 220], aim: [72, 26] },
      { id: 'paints', area: [0, 50, 26, 66], stand: [12, 90], boing: [13, 57, 170, 60] },
      { id: 'turboShelf', area: [0, 17, 26, 48], stand: [14, 90], boing: [13, 32, 170, 120] },
      { id: 'toGarage', area: [0, 80, 9, 100], stand: [3, 93], exit: { to: 'garage', at: [5, 90], arrive: [92, 92], dir: 'l' } },
      { id: 'toDyno', area: [91, 80, 100, 100], stand: [97, 93], exit: { to: 'dyno', at: [95, 90], arrive: [8, 90], dir: 'r' }, when: act(2) },
    ],
    props: [{ id: 'car', art: '@car', x: 50, y: 59, w: 470, when: () => true, shadow: false, z: 560, stand: [30, 92] }, { id: 'turboSit', art: 'art/sprites/item-turbo.webp', x: 73, y: 76, w: 96, shine: true, when: (s) => !!s.flags.truckHappy && !s.flags.gotTurbo, stand: [70, 92] }],
    cast: [{ id: 'ziggy', x: 87, y: 91, flip: true, when: act(2, 3) }],
  },
  dyno: {
    id: 'dyno', title: 'Wind Tunnel', start: [10, 90], walk: [4, 58, 97, 97], music: 'dyno',
    look: (s) => look('bg-dyno-test-tunnel', [fx(1, 50, 31.7, 141, 141, 0.71, s.flags.gotGlasses ? (s.flags.charged ? 5 : 3.2) : 0.0001), fx(5, 50, 32, 330, 330, s.flags.gotGlasses ? 0.35 : 0.05, 5), fx(5, 50, 62, 300, 130, 0.18, 3)], s.flags.gotGlasses ? 'embers' : 'dust', [0.52, 1], [1, 0.9, 0.78]),
    spots: [
      { id: 'fan', area: [35, 6, 65, 50], stand: [50, 66], aim: [50, 32] },
      { id: 'dials', area: [5, 6, 32, 28], stand: [24, 74], boing: [20, 18, 190, 90], aim: [12, 16] },
      { id: 'dials2', area: [68, 6, 96, 28], stand: [80, 74], boing: [80, 18, 190, 90] },
      { id: 'pad', area: [22, 47, 78, 56], stand: [40, 66] },
      { id: 'toPaint', area: [0, 78, 9, 100], stand: [3, 91], exit: { to: 'paint', at: [5, 88], arrive: [92, 92], dir: 'l' } },
    ],
    props: [{ id: 'fanGlasses', art: 'art/items/glasses.webp', x: 51, y: 36, w: 136, rot: -0.3, shine: true, shadow: false, when: no('gotGlasses'), z: 0, stand: [50, 66] }],
    cast: [],
  },
  bay: {
    id: 'bay', title: 'Shark Bay', start: [12, 90], walk: [4, 60, 97, 97], music: 'bay',
    look: () => look('bg-shark-bay-dock', [fx(5, 87, 30, 130, 120, 0.4, 1.6), fx(5, 6, 32, 120, 100, 0.4, 1.9), fx(5, 19, 38, 90, 70, 0.4, 2.2), fx(6, 5, 16, 60, 90, 9, 1.8), fx(6, 14, 26, 44, 60, 7, 2.1), fx(6, 95, 17, 60, 90, 9, 1.6), fx(3, 47, 35, 200, 110, 0.012, 1.4)], 'bubbles', [0.5, 1], [0.94, 0.95, 1]),
    spots: [
      { id: 'shark', area: [35, 18, 62, 43], stand: [38, 70], boing: [46, 30, 190, 110], aim: [42, 34] },
      { id: 'tank', area: [82, 22, 96, 44], stand: [86, 74], boing: [87, 32, 100, 90] },
      { id: 'tank2', area: [0, 24, 26, 46], stand: [16, 74], boing: [12, 34, 170, 80] },
      { id: 'toArena', area: [44, 42, 57, 56], stand: [50, 60], exit: { to: 'arena', at: [50.5, 50], arrive: [50, 90], dir: 'u' } },
      { id: 'toGarage', area: [0, 78, 9, 100], stand: [3, 91], exit: { to: 'garage', at: [5, 88], arrive: [82, 90], dir: 'l' } },
    ],
    props: [{ id: 'sharkGear', art: 'art/sprites/item-gear.webp', x: 42, y: 37, w: 54, shine: true, shadow: false, when: no('gotGear'), z: 0, stand: [40, 70] }],
    cast: [{ id: 'viper', x: 72, y: 82, flip: true, when: act(3, 3) }],
  },
  arena: {
    id: 'arena', title: 'Stunt Arena Lookout', start: [50, 90], walk: [0, 0, 100, 100], noHero: true, music: 'bay',
    look: (s) => { const on = s.flags.gearsFixed ? 1 : 0; return look('bg-stunt-arena', [fx(1, 36.8, 38.5, 74, 74, 0, 1.6 + on), fx(1, 31.6, 86, 62, 62, 0, on * 1.5 || 0.0001), fx(1, 37, 69, 36, 36, 0, on * -2.4 || 0.0001), fx(3, 72, 22, 260, 180, on ? 0.02 : 0.006, on ? 2.4 : 0.9), fx(3, 27, 22, 230, 160, 0.012, 1.1), fx(5, 37, 38, 200, 190, 0.35, 3), fx(5, 50, 4, 620, 130, 0.25, 0.8)], 'dust', [1, 1]) },
    spots: [
      { id: 'console', area: [2, 46, 58, 100], stand: [50, 90], boing: [30, 76, 300, 130], aim: [32, 70] },
      { id: 'trexBig', area: [54, 6, 82, 48], stand: [50, 90], boing: [70, 26, 230, 180], aim: [62, 24] },
      { id: 'sharkBig', area: [14, 4, 44, 50], stand: [50, 90], boing: [30, 24, 220, 160] },
      { id: 'toBay', area: [88, 80, 100, 100], stand: [50, 90], exit: { to: 'bay', at: [94, 90], arrive: [50, 64], dir: 'r' } },
    ],
    props: [], cast: [],
  },
  hall: {
    id: 'hall', title: 'Hall of Champions', start: [12, 92], walk: [4, 63, 97, 97], music: 'hall',
    look: () => look('bg-champions-hall', [fx(5, 47, 26, 330, 330, 0.12, 0.8), fx(5, 50, 48, 130, 130, 0.35, 1.8), fx(6, 9.5, 10, 50, 110, 8, 1.4), fx(6, 29, 20, 34, 100, 7, 1.7), fx(6, 74, 20, 34, 100, 7, 1.5), fx(6, 91, 10, 50, 110, 8, 1.2)], 'dust', [0.5, 1]),
    spots: [
      { id: 'casesL', area: [0, 30, 38, 62], stand: [22, 76], boing: [16, 46, 200, 110] },
      { id: 'casesR', area: [64, 30, 100, 62], stand: [80, 76], boing: [82, 46, 200, 110] },
      { id: 'toPodium', area: [43, 38, 57, 62], stand: [50, 66], exit: { to: 'podium', at: [50, 56], arrive: [50, 93], dir: 'u' }, when: (s) => !!s.flags.pitDone || s.act === 5 },
      { id: 'toGarage', area: [0, 80, 8, 100], stand: [3, 93], exit: { to: 'garage', at: [5, 90], arrive: [60, 66], dir: 'l' } },
    ],
    props: [
      { id: 'table', art: 'art/items/cup1-icon.webp', x: 41, y: 76, w: 104, shine: true, when: (s) => s.act === 4 && !s.flags.cupFixed, stand: [47, 86] },
      { id: 'cupDone', art: 'art/sprites/item-cup.webp', x: 41, y: 72, w: 130, shine: true, when: (s) => !!s.flags.cupFixed && s.act === 4, stand: [47, 86] },
    ],
    cast: [
      { id: 'sparky', x: 29, y: 86, when: act(4, 4) }, { id: 'ziggy', x: 62, y: 90, flip: true, when: act(4, 4) }, { id: 'bolt', x: 18, y: 92, when: act(4, 4) },
      { id: 'viper', x: 85, y: 80, flip: true, when: act(4, 4), sad: no('viperOk') }, { id: 'rex', x: 73, y: 78, when: act(4, 4) },
    ],
  },
  podium: {
    id: 'podium', title: 'Championship Podium', start: [50, 95], walk: [26, 92, 76, 97], music: 'podium',
    look: () => look('bg-championship-podium', [fx(5, 32, 10, 190, 150, 0.6, 3.1), fx(5, 64, 10, 170, 140, 0.6, 2.3), fx(5, 54, 18, 130, 110, 0.6, 3.9), fx(6, 6, 45, 120, 100, 10, 2.2), fx(6, 92, 62, 150, 110, 12, 1.9), fx(5, 50, 45, 640, 200, 0.12, 6)], 'confetti', [0.9, 1]),
    spots: [
      { id: 'stand', area: [28, 70, 71, 97], stand: [50, 96] },
      { id: 'toHall', area: [0, 82, 9, 100], stand: [26, 95], exit: { to: 'hall', at: [5, 91], arrive: [50, 68], dir: 'l' } },
    ],
    props: [],
    cast: [
      { id: 'viper', x: 78, y: 95, flip: true, when: act(4, 4) }, { id: 'sparky', x: 20, y: 95, when: act(4) },
      { id: 'ziggy', x: 36.5, y: 80.5, when: act(5) }, { id: 'viper', x: 64, y: 83, when: act(5) }, { id: 'rex', x: 90, y: 94, when: act(5) }, { id: 'bolt', x: 8, y: 82, when: act(5) },
    ],
  },
}

export const ITEM_ART: Record<ItemId, string> = {
  wrench: 'art/sprites/item-wrench.webp', wheel: 'art/items/wheel.webp', windupKey: 'art/sprites/item-track-key.webp', paddle: 'art/items/paddle.webp', turbo: 'art/sprites/item-turbo.webp', glasses: 'art/items/glasses.webp',
  map: 'art/sprites/item-map.webp', gear: 'art/sprites/item-gear.webp', cup1: 'art/items/cup1-icon.webp', cup2: 'art/items/cup2-icon.webp', cup3: 'art/items/cup3-icon.webp', cup: 'art/sprites/item-cup.webp',
}
export const ITEM_NAME: Record<ItemId, string> = {
  wrench: 'Bolt\'s wrench', wheel: 'a race wheel', windupKey: 'the wind-up key', paddle: 'the bitten paint stick', turbo: 'the turbo', glasses: 'Viper\'s star glasses', map: 'the secret map', gear: 'the golden gear',
  cup1: 'a piece of the Cup', cup2: 'a piece of the Cup', cup3: 'a piece of the Cup', cup: 'the Championship Cup',
}
export const spotsIn = (s: GameSave, r: RoomId = s.room) => ROOMS[r].spots.filter((q) => !q.when || q.when(s))
export const propsIn = (s: GameSave, r: RoomId = s.room) => ROOMS[r].props.filter((q) => q.when(s))
export const castIn = (s: GameSave, r: RoomId = s.room) => { const seen = new Set<RigId>(); return ROOMS[r].cast.filter((c) => (!c.when || c.when(s)) && !seen.has(c.id) && seen.add(c.id)) }
export { has, X, Y }

/** The door to take first when walking from one room to another. */
export function routeTo(s: GameSave, to: RoomId): Spot | null {
  const from = s.room; if (from === to) return null
  const seen = new Set<RoomId>([from]); let edge: { room: RoomId; first: Spot }[] = spotsIn(s, from).filter((q) => q.exit).map((q) => ({ room: q.exit!.to, first: q }))
  if (from === 'garage' && s.act >= 3) { const g = ROOMS.garage.spots.find((q) => q.id === 'gate')!; edge.push({ room: 'bay', first: g }) }
  while (edge.length) {
    const next: typeof edge = []
    for (const e of edge) {
      if (e.room === to) return e.first; if (seen.has(e.room)) continue; seen.add(e.room)
      for (const q of spotsIn(s, e.room)) if (q.exit) next.push({ room: q.exit.to, first: e.first })
      if (e.room === 'garage' && s.act >= 3) next.push({ room: 'bay', first: e.first })
    }
    edge = next
  }
  return null
}
