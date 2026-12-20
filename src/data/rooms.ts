import type { ItemId, RoomId } from '../types'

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

export const ROOM_BACKGROUNDS: Record<RoomId, string> = {
  garage: 'art/bg-garage-floor.webp',
  paint: 'art/bg-paint-turbo-bay.webp',
  arena: 'art/bg-stunt-arena.webp',
  podium: 'art/bg-championship-podium.webp',
}

export const ROOM_TITLES: Record<RoomId, string> = {
  garage: 'Garage Floor and Tool Bay',
  paint: 'Paint and Turbo Bay',
  arena: 'Dino and Shark Stunt Arena',
  podium: 'Championship Fireworks Podium',
}

export const HOTSPOTS: Hotspot[] = [
  { id: 'toolbox', room: 'garage', x: 1, y: 12, w: 22, h: 48, label: 'shiny red toolbox', kind: 'object' },
  { id: 'workbench', room: 'garage', x: 0, y: 52, w: 40, h: 36, label: 'busy workbench', kind: 'object' },
  { id: 'wrench', room: 'garage', x: 8, y: 58, w: 12, h: 10, label: 'missing wrench', kind: 'object' },
  { id: 'horn', room: 'garage', x: 4, y: 28, w: 10, h: 12, label: 'honk horn', kind: 'object' },
  { id: 'windup', room: 'garage', x: 78, y: 62, w: 10, h: 10, label: 'wind-up key', kind: 'object' },
  { id: 'dino', room: 'garage', x: 54, y: 46, w: 32, h: 32, label: 'sleepy robo-dino', kind: 'character' },
  { id: 'gate', room: 'garage', x: 80, y: 32, w: 16, h: 28, label: 'glowing track gate', kind: 'object' },
  { id: 'sparky', room: 'garage', x: 34, y: 42, w: 14, h: 42, label: 'Chief Sparky', kind: 'character' },
  { id: 'bolt', room: 'garage', x: 20, y: 44, w: 14, h: 40, label: 'Bolt the Pit-Bot', kind: 'character' },
  { id: 'playerSpot', room: 'garage', x: 46, y: 44, w: 12, h: 40, label: 'you', kind: 'character' },

  { id: 'paintCans', room: 'paint', x: 2, y: 8, w: 28, h: 22, label: 'rainbow paint cans', kind: 'object' },
  { id: 'bolts', room: 'paint', x: 30, y: 18, w: 22, h: 28, label: 'color-coded bolts', kind: 'object' },
  { id: 'engine', room: 'paint', x: 28, y: 48, w: 18, h: 16, label: 'race engine', kind: 'object' },
  { id: 'lift', room: 'paint', x: 28, y: 58, w: 36, h: 28, label: 'customizer lift', kind: 'object' },
  { id: 'truck', room: 'paint', x: 62, y: 18, w: 36, h: 48, label: 'borrowed monster truck', kind: 'object' },
  { id: 'turbo', room: 'paint', x: 70, y: 58, w: 14, h: 12, label: 'turbo charger', kind: 'object' },
  { id: 'sparkyPaint', room: 'paint', x: 14, y: 46, w: 14, h: 40, label: 'Chief Sparky', kind: 'character' },
  { id: 'ziggy', room: 'paint', x: 46, y: 44, w: 14, h: 42, label: 'Ziggy', kind: 'character' },

  { id: 'console', room: 'arena', x: 2, y: 52, w: 42, h: 40, label: 'pit console', kind: 'object' },
  { id: 'gear', room: 'arena', x: 18, y: 62, w: 12, h: 14, label: 'golden gear', kind: 'object' },
  { id: 'trex', room: 'arena', x: 62, y: 8, w: 34, h: 48, label: 'mechanical T-Rex', kind: 'character' },
  { id: 'shark', room: 'arena', x: 4, y: 8, w: 36, h: 42, label: 'mechanical shark', kind: 'character' },
  { id: 'map', room: 'arena', x: 46, y: 70, w: 12, h: 12, label: 'shortcut map', kind: 'object' },
  { id: 'sparkyArena', room: 'arena', x: 40, y: 52, w: 14, h: 38, label: 'Chief Sparky', kind: 'character' },
  { id: 'viperArena', room: 'arena', x: 54, y: 50, w: 12, h: 40, label: 'Viper Vance', kind: 'character' },

  { id: 'trophyStand', room: 'podium', x: 34, y: 52, w: 32, h: 32, label: 'championship podium', kind: 'object' },
  { id: 'pieces', room: 'podium', x: 38, y: 42, w: 24, h: 12, label: 'trophy pieces', kind: 'object' },
  { id: 'sparkyPodium', room: 'podium', x: 14, y: 42, w: 14, h: 42, label: 'Chief Sparky', kind: 'character' },
  { id: 'viper', room: 'podium', x: 70, y: 42, w: 12, h: 42, label: 'Viper Vance', kind: 'character' },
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

export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL || '/'
  return `${base}${path.replace(/^\//, '')}`
}
