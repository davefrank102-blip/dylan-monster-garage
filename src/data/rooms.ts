import type { Chapter, ItemId, RoomId } from '../types'

export interface Hotspot {
  id: string
  room: RoomId
  x: number
  y: number
  w: number
  h: number
  label: string
  kind: 'object' | 'character' | 'exit'
}

export interface ActorSpot {
  id: string
  sprite: 'sparky' | 'bolt' | 'ziggy' | 'viper' | 'dino' | 'player'
  x: number
  feetY: number
  height: number
}

export const ALL_ROOMS: RoomId[] = [
  'garage',
  'locker',
  'paint',
  'dyno',
  'sharkBay',
  'arena',
  'hall',
  'podium',
]

export const ROOM_BACKGROUNDS: Record<RoomId, string> = {
  garage: 'art/bg-garage-floor.webp',
  locker: 'art/bg-parts-locker.webp',
  paint: 'art/bg-paint-turbo-bay.webp',
  dyno: 'art/bg-dyno-test-tunnel.webp',
  sharkBay: 'art/bg-shark-bay-dock.webp',
  arena: 'art/bg-stunt-arena.webp',
  hall: 'art/bg-champions-hall.webp',
  podium: 'art/bg-championship-podium.webp',
}

export const ROOM_TITLES: Record<RoomId, string> = {
  garage: 'Garage Floor',
  locker: 'Parts and Tool Locker',
  paint: 'Paint and Turbo Bay',
  dyno: 'Turbo Dyno and Wind Tunnel',
  sharkBay: 'Shark Bay Paddock',
  arena: 'Stunt Arena Overlook',
  hall: 'Hall of Champions',
  podium: 'Championship Podium',
}

export const ROOM_ANNOUNCEMENTS: Record<RoomId, string> = {
  garage: 'Garage Floor! The sleepy robo-dino is waiting by the glowing gate.',
  locker: 'Parts and Tool Locker! Bolt is here with tools and spare parts.',
  paint: 'Paint and Turbo Bay! Time to customize your supercar.',
  dyno: 'Turbo Dyno and Wind Tunnel! The giant fan is ready for a speed test.',
  sharkBay: 'Shark Bay Paddock! The giant shark arch is smiling at you.',
  arena: 'Stunt Arena Overlook! Look at the shark, the T-Rex, and the pit console.',
  hall: 'Hall of Champions! Trophy cases and a glowing archway are waiting.',
  podium: 'Championship Podium! The golden stage is ready for a winner.',
}

export const CHAPTER_ROOMS: Record<Chapter, [RoomId, RoomId]> = {
  1: ['garage', 'locker'],
  2: ['paint', 'dyno'],
  3: ['sharkBay', 'arena'],
  4: ['hall', 'podium'],
}

export const ROOM_CHAPTER: Record<RoomId, Chapter> = {
  garage: 1,
  locker: 1,
  paint: 2,
  dyno: 2,
  sharkBay: 3,
  arena: 3,
  hall: 4,
  podium: 4,
}

export const EXIT_DESTINATIONS: Record<string, RoomId> = {
  exitLocker: 'locker',
  exitGarage: 'garage',
  exitDyno: 'dyno',
  exitPaint: 'paint',
  exitArena: 'arena',
  exitBay: 'sharkBay',
  exitPodium: 'podium',
  exitHall: 'hall',
}

export const ROOM_ACTORS: Record<RoomId, ActorSpot[]> = {
  garage: [
    { id: 'playerSpot', sprite: 'player', x: 50, feetY: 84, height: 42 },
    { id: 'sparky', sprite: 'sparky', x: 40, feetY: 84, height: 35 },
    { id: 'dino', sprite: 'dino', x: 54, feetY: 82, height: 28 },
  ],
  locker: [
    { id: 'playerSpotLocker', sprite: 'player', x: 48, feetY: 84, height: 42 },
    { id: 'bolt', sprite: 'bolt', x: 24, feetY: 80, height: 35 },
  ],
  paint: [
    { id: 'playerSpotPaint', sprite: 'player', x: 46, feetY: 84, height: 40 },
    { id: 'sparkyPaint', sprite: 'sparky', x: 10, feetY: 84, height: 35 },
    { id: 'ziggy', sprite: 'ziggy', x: 90, feetY: 84, height: 35 },
  ],
  dyno: [
    { id: 'playerSpotDyno', sprite: 'player', x: 48, feetY: 84, height: 42 },
    { id: 'sparkyDyno', sprite: 'sparky', x: 18, feetY: 80, height: 35 },
    { id: 'ziggyDyno', sprite: 'ziggy', x: 78, feetY: 80, height: 35 },
  ],
  sharkBay: [
    { id: 'playerSpotBay', sprite: 'player', x: 48, feetY: 84, height: 42 },
    { id: 'sparkyBay', sprite: 'sparky', x: 20, feetY: 80, height: 35 },
    { id: 'viperBay', sprite: 'viper', x: 76, feetY: 80, height: 35 },
  ],
  arena: [],
  hall: [
    { id: 'playerSpotHall', sprite: 'player', x: 48, feetY: 84, height: 42 },
    { id: 'sparkyHall', sprite: 'sparky', x: 22, feetY: 80, height: 35 },
    { id: 'viperHall', sprite: 'viper', x: 74, feetY: 80, height: 35 },
  ],
  podium: [
    { id: 'playerSpot', sprite: 'player', x: 50, feetY: 77, height: 32 },
    { id: 'sparkyPodium', sprite: 'sparky', x: 16, feetY: 84, height: 35 },
    { id: 'viper', sprite: 'viper', x: 82, feetY: 84, height: 35 },
  ],
}

export const HOTSPOTS: Hotspot[] = [
  { id: 'toolbox', room: 'garage', x: 1, y: 8, w: 22, h: 42, label: 'shiny red toolbox', kind: 'object' },
  { id: 'workbench', room: 'garage', x: 0, y: 50, w: 36, h: 34, label: 'busy workbench', kind: 'object' },
  { id: 'horn', room: 'garage', x: 4, y: 22, w: 12, h: 14, label: 'honk horn', kind: 'object' },
  { id: 'dino', room: 'garage', x: 56, y: 48, w: 28, h: 32, label: 'sleepy robo-dino', kind: 'character' },
  { id: 'gate', room: 'garage', x: 82, y: 36, w: 16, h: 28, label: 'glowing track gate', kind: 'object' },
  { id: 'sparky', room: 'garage', x: 34, y: 49, w: 12, h: 35, label: 'Chief Sparky', kind: 'character' },
  { id: 'playerSpot', room: 'garage', x: 44, y: 42, w: 12, h: 42, label: 'you', kind: 'character' },
  { id: 'exitLocker', room: 'garage', x: 88, y: 62, w: 10, h: 16, label: 'Parts Locker door', kind: 'exit' },

  { id: 'bolt', room: 'locker', x: 18, y: 45, w: 12, h: 35, label: 'Bolt the Pit-Bot', kind: 'character' },
  { id: 'wrench', room: 'locker', x: 30, y: 68, w: 12, h: 12, label: 'missing wrench', kind: 'object' },
  { id: 'windup', room: 'locker', x: 58, y: 44, w: 12, h: 12, label: 'wind-up key', kind: 'object' },
  { id: 'workbenchLocker', room: 'locker', x: 48, y: 38, w: 28, h: 20, label: 'tool workbench', kind: 'object' },
  { id: 'playerSpotLocker', room: 'locker', x: 42, y: 42, w: 12, h: 42, label: 'you', kind: 'character' },
  { id: 'exitGarage', room: 'locker', x: 2, y: 62, w: 10, h: 16, label: 'Garage Floor door', kind: 'exit' },

  { id: 'paintCans', room: 'paint', x: 2, y: 8, w: 24, h: 22, label: 'rainbow paint cans', kind: 'object' },
  { id: 'bolts', room: 'paint', x: 28, y: 16, w: 22, h: 26, label: 'color-coded bolts', kind: 'object' },
  { id: 'engine', room: 'paint', x: 30, y: 46, w: 16, h: 14, label: 'race engine', kind: 'object' },
  { id: 'lift', room: 'paint', x: 30, y: 56, w: 34, h: 26, label: 'customizer lift', kind: 'object' },
  { id: 'truck', room: 'paint', x: 64, y: 16, w: 34, h: 46, label: 'borrowed monster truck', kind: 'object' },
  { id: 'sparkyPaint', room: 'paint', x: 4, y: 49, w: 12, h: 35, label: 'Chief Sparky', kind: 'character' },
  { id: 'ziggy', room: 'paint', x: 84, y: 49, w: 12, h: 35, label: 'Ziggy', kind: 'character' },
  { id: 'playerSpotPaint', room: 'paint', x: 40, y: 44, w: 12, h: 40, label: 'you', kind: 'character' },
  { id: 'exitDyno', room: 'paint', x: 88, y: 62, w: 10, h: 16, label: 'Dyno Tunnel door', kind: 'exit' },

  { id: 'turbo', room: 'dyno', x: 24, y: 62, w: 12, h: 12, label: 'turbo charger', kind: 'object' },
  { id: 'speedDial', room: 'dyno', x: 8, y: 14, w: 14, h: 16, label: 'speed-dial console', kind: 'object' },
  { id: 'turbine', room: 'dyno', x: 38, y: 18, w: 24, h: 32, label: 'wind-tunnel turbine', kind: 'object' },
  { id: 'sparkyDyno', room: 'dyno', x: 12, y: 45, w: 12, h: 35, label: 'Chief Sparky', kind: 'character' },
  { id: 'ziggyDyno', room: 'dyno', x: 72, y: 45, w: 12, h: 35, label: 'Ziggy', kind: 'character' },
  { id: 'playerSpotDyno', room: 'dyno', x: 42, y: 42, w: 12, h: 42, label: 'you', kind: 'character' },
  { id: 'exitPaint', room: 'dyno', x: 2, y: 62, w: 10, h: 16, label: 'Paint Bay door', kind: 'exit' },

  { id: 'gear', room: 'sharkBay', x: 29, y: 62, w: 12, h: 12, label: 'golden gear', kind: 'object' },
  { id: 'map', room: 'sharkBay', x: 56, y: 62, w: 12, h: 12, label: 'shortcut map', kind: 'object' },
  { id: 'sharkArch', room: 'sharkBay', x: 40, y: 22, w: 24, h: 28, label: 'Shark Arch', kind: 'object' },
  { id: 'sparkyBay', room: 'sharkBay', x: 14, y: 45, w: 12, h: 35, label: 'Chief Sparky', kind: 'character' },
  { id: 'viperBay', room: 'sharkBay', x: 70, y: 45, w: 12, h: 35, label: 'Viper Vance', kind: 'character' },
  { id: 'playerSpotBay', room: 'sharkBay', x: 42, y: 42, w: 12, h: 42, label: 'you', kind: 'character' },
  { id: 'exitArena', room: 'sharkBay', x: 88, y: 62, w: 10, h: 16, label: 'Stunt Arena Overlook', kind: 'exit' },

  { id: 'console', room: 'arena', x: 2, y: 52, w: 42, h: 40, label: 'pit console', kind: 'object' },
  { id: 'trex', room: 'arena', x: 62, y: 8, w: 34, h: 48, label: 'mechanical T-Rex', kind: 'character' },
  { id: 'shark', room: 'arena', x: 4, y: 8, w: 36, h: 42, label: 'mechanical shark', kind: 'character' },
  { id: 'exitBay', room: 'arena', x: 2, y: 78, w: 12, h: 14, label: 'Shark Bay Paddock', kind: 'exit' },

  { id: 'trophyCaseLeft', room: 'hall', x: 2, y: 18, w: 22, h: 42, label: 'left trophy cases', kind: 'object' },
  { id: 'trophyCaseRight', room: 'hall', x: 76, y: 18, w: 22, h: 42, label: 'right trophy cases', kind: 'object' },
  { id: 'banner', room: 'hall', x: 42, y: 8, w: 16, h: 28, label: 'Championship Banner', kind: 'object' },
  { id: 'pieces', room: 'hall', x: 34, y: 66, w: 32, h: 12, label: 'trophy pieces', kind: 'object' },
  { id: 'sparkyHall', room: 'hall', x: 16, y: 45, w: 12, h: 35, label: 'Chief Sparky', kind: 'character' },
  { id: 'viperHall', room: 'hall', x: 68, y: 45, w: 12, h: 35, label: 'Viper Vance', kind: 'character' },
  { id: 'playerSpotHall', room: 'hall', x: 42, y: 42, w: 12, h: 42, label: 'you', kind: 'character' },
  { id: 'exitPodium', room: 'hall', x: 45, y: 26, w: 10, h: 14, label: 'glowing center archway', kind: 'exit' },

  { id: 'trophyStand', room: 'podium', x: 38, y: 58, w: 24, h: 16, label: 'championship podium', kind: 'object' },
  { id: 'sparkyPodium', room: 'podium', x: 10, y: 49, w: 12, h: 35, label: 'Chief Sparky', kind: 'character' },
  { id: 'viper', room: 'podium', x: 76, y: 49, w: 12, h: 35, label: 'Viper Vance', kind: 'character' },
  { id: 'playerSpot', room: 'podium', x: 44, y: 39, w: 12, h: 32, label: 'you', kind: 'character' },
  { id: 'exitHall', room: 'podium', x: 2, y: 70, w: 10, h: 14, label: 'Hall of Champions', kind: 'exit' },
]

export const ITEM_LABELS: Record<ItemId, string> = {
  wrench: 'Bolt\'s wrench',
  horn: 'honk horn',
  windupKey: 'wind-up key',
  trackKey: 'track key',
  redBolt: 'red bolt',
  blueBolt: 'blue bolt',
  yellowBolt: 'yellow bolt',
  turboCharger: 'turbo charger',
  goldenGear: 'golden gear',
  shortcutMap: 'shortcut map',
  trophy1: 'trophy piece one',
  trophy2: 'trophy piece two',
  trophy3: 'trophy piece three',
  championshipCup: 'Championship Cup',
}

export function hotspotsFor(room: RoomId): Hotspot[] {
  return HOTSPOTS.filter((h) => h.room === room)
}

export function hotspotById(id: string): Hotspot | undefined {
  return HOTSPOTS.find((h) => h.id === id)
}

export function defaultRoomForChapter(chapter: Chapter): RoomId {
  return CHAPTER_ROOMS[chapter][0]
}

export function isRoomId(value: string): value is RoomId {
  return ALL_ROOMS.includes(value as RoomId)
}

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${path.replace(/^\//, '')}`
}
