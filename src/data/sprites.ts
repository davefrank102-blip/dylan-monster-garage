import type { ItemId, Verb } from '../types'
import { assetUrl } from './rooms'

export const SPRITE_FILES = [
  'icon-look.webp',
  'icon-talk.webp',
  'icon-grab.webp',
  'icon-use.webp',
  'icon-speaker.webp',
  'icon-customizer.webp',
  'icon-save.webp',
  'item-wrench.webp',
  'item-horn.webp',
  'item-track-key.webp',
  'item-paint-cans.webp',
  'item-turbo.webp',
  'item-gear.webp',
  'item-map.webp',
  'item-trophy-piece.webp',
  'item-cup.webp',
  'char-sparky.webp',
  'char-bolt.webp',
  'char-ziggy.webp',
  'char-viper.webp',
  'char-robodino.webp',
] as const

export type SpriteFile = (typeof SPRITE_FILES)[number]

export function spriteUrl(file: SpriteFile): string {
  return assetUrl(`art/sprites/${file}`)
}

export const VERB_SPRITES: Record<Verb | 'repeat' | 'customizer' | 'save' | 'mute', SpriteFile> = {
  look: 'icon-look.webp',
  talk: 'icon-talk.webp',
  grab: 'icon-grab.webp',
  use: 'icon-use.webp',
  repeat: 'icon-speaker.webp',
  customizer: 'icon-customizer.webp',
  save: 'icon-save.webp',
  mute: 'icon-speaker.webp',
}

export const ITEM_SPRITES: Record<ItemId, SpriteFile> = {
  wrench: 'item-wrench.webp',
  horn: 'item-horn.webp',
  windupKey: 'item-track-key.webp',
  trackKey: 'item-track-key.webp',
  redBolt: 'item-gear.webp',
  blueBolt: 'item-gear.webp',
  yellowBolt: 'item-gear.webp',
  turboCharger: 'item-turbo.webp',
  goldenGear: 'item-gear.webp',
  shortcutMap: 'item-map.webp',
  trophy1: 'item-trophy-piece.webp',
  trophy2: 'item-trophy-piece.webp',
  trophy3: 'item-trophy-piece.webp',
  championshipCup: 'item-cup.webp',
}

export const CHAR_SPRITES = {
  sparky: 'char-sparky.webp',
  bolt: 'char-bolt.webp',
  ziggy: 'char-ziggy.webp',
  viper: 'char-viper.webp',
  dino: 'char-robodino.webp',
} as const

export const CHOICE_SPRITES: Record<string, SpriteFile> = {
  turbo: 'item-turbo.webp',
  helmet: 'icon-customizer.webp',
  trophy: 'item-cup.webp',
  wrench: 'item-wrench.webp',
  car: 'icon-customizer.webp',
  star: 'icon-look.webp',
  dino: 'char-robodino.webp',
  map: 'item-map.webp',
}

export const HOTSPOT_PROPS: Record<string, SpriteFile> = {
  wrench: 'item-wrench.webp',
  horn: 'item-horn.webp',
  windup: 'item-track-key.webp',
  turbo: 'item-turbo.webp',
  gear: 'item-gear.webp',
  map: 'item-map.webp',
  paintCans: 'item-paint-cans.webp',
  pieces: 'item-trophy-piece.webp',
  gate: 'item-track-key.webp',
}
