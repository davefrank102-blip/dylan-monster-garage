export type SkinTone = 'porcelain' | 'light' | 'tan' | 'olive' | 'brown' | 'deep'
export type HairStyle = 'short' | 'spiky' | 'curly' | 'wavy' | 'ponytail' | 'buzz'
export type HairColor = 'black' | 'brown' | 'blonde' | 'red' | 'auburn' | 'silver'
export type JacketColor = 'flame-red' | 'electric-blue' | 'lime' | 'gold' | 'purple' | 'midnight'
export type HelmetColor = 'red' | 'blue' | 'orange' | 'white' | 'black' | 'gold'
export type VisorColor = 'smoke' | 'gold' | 'blue' | 'green' | 'rainbow'

export type BodyColor =
  | 'electric-blue'
  | 'blazing-red'
  | 'hot-orange'
  | 'neon-lime'
  | 'solar-yellow'
  | 'royal-purple'
  | 'pearl-white'
  | 'midnight-black'

export type CarPattern = 'flames' | 'stripes' | 'lightning' | 'checkered' | 'starburst' | 'clean'
export type SpoilerId = 'none' | 'lip' | 'gt' | 'rocket' | 'hyper'
export type WheelId = 'chrome' | 'orange' | 'neon' | 'gold' | 'turbo'

export type ItemId = 'wrench' | 'wheel' | 'windupKey' | 'paddle' | 'turbo' | 'glasses' | 'map' | 'gear' | 'cup1' | 'cup2' | 'cup3' | 'cup'
export type ClueId = 'footprint' | 'bite' | 'glitter'
export type RoomId = 'garage' | 'locker' | 'paint' | 'dyno' | 'bay' | 'arena' | 'hall' | 'podium'
/** 1 to 4 are the story; 5 means the Cup is won and everything is open to play again. */
export type ActNo = 1 | 2 | 3 | 4 | 5
export type TrackId = 'rookie' | 'turbo' | 'stunt' | 'championship'
export type GameId = 'rummage' | 'wheel' | 'windup' | 'mix' | 'rev' | 'shark' | 'gears' | 'cup' | 'pit'
export type SpeakerId = 'hero' | 'sparky' | 'bolt' | 'ziggy' | 'viper' | 'rex' | 'truck' | 'announcer' | 'narrator'

export interface RacerAppearance {
  name: string
  skin: SkinTone
  hairStyle: HairStyle
  hairColor: HairColor
  jacketColor: JacketColor
  helmetColor: HelmetColor
  visorColor: VisorColor
}

export interface CarCustomization {
  bodyColor: BodyColor
  pattern: CarPattern
  number: string
  spoiler: SpoilerId
  wheels: WheelId
}

export interface Upgrades {
  turbo: boolean
  gripWheels: boolean
  sparkleSpeed: boolean
  stuntWings: boolean
}

export interface GameSave {
  version: 2
  slot: number
  racer: RacerAppearance
  car: CarCustomization
  act: ActNo
  room: RoomId
  inventory: ItemId[]
  clues: ClueId[]
  flags: Record<string, boolean>
  upgrades: Upgrades
  /** Rivals ease off so a five-year-old always has a chance. */
  neverFail: boolean
  muted: boolean
  updatedAt: number
}

export interface SlotSummary { slot: number; empty: boolean; save?: GameSave }

export const SAVE_SLOT_COUNT = 4
export const STORAGE_KEY = 'monster-garage-championship-saves-v1'
export const ACTIVE_SLOT_KEY = 'monster-garage-active-slot-v1'
