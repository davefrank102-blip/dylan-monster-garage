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

export type ItemId =
  | 'wrench'
  | 'horn'
  | 'windupKey'
  | 'trackKey'
  | 'redBolt'
  | 'blueBolt'
  | 'yellowBolt'
  | 'turboCharger'
  | 'goldenGear'
  | 'shortcutMap'
  | 'trophy1'
  | 'trophy2'
  | 'trophy3'
  | 'championshipCup'

export type RoomId =
  | 'garage'
  | 'locker'
  | 'paint'
  | 'dyno'
  | 'sharkBay'
  | 'arena'
  | 'hall'
  | 'podium'
export type Chapter = 1 | 2 | 3 | 4
export type TrackId = 'rookie' | 'turbo' | 'stunt' | 'championship'
export type Verb = 'look' | 'talk' | 'grab' | 'use'
export type SpeakerId = 'player' | 'sparky' | 'bolt' | 'ziggy' | 'viper' | 'announcer' | 'narrator'
export type ScreenId =
  | 'title'
  | 'creator'
  | 'adventure'
  | 'customizer'
  | 'puzzle'
  | 'race'
  | 'podium'

export type PuzzleId = 'bolts' | 'trophy' | null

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

export interface AdventureFlags {
  metSparky: boolean
  metBolt: boolean
  foundWrench: boolean
  returnedWrench: boolean
  foundHorn: boolean
  foundWindup: boolean
  wokeDino: boolean
  gotTrackKey: boolean
  race1Done: boolean
  openedCustomizer: boolean
  matchedBolts: boolean
  foundTurbo: boolean
  installedTurbo: boolean
  race2Done: boolean
  foundGear: boolean
  fixedGear: boolean
  foundMap: boolean
  race3Done: boolean
  assembledCup: boolean
  race4Done: boolean
  champion: boolean
}

export interface DialogueChoice {
  id: string
  icon: 'turbo' | 'helmet' | 'trophy' | 'wrench' | 'car' | 'star' | 'dino' | 'map'
  spoken: string
}

export interface TalkieState {
  speaker: SpeakerId
  line: string
  choices?: DialogueChoice[]
}

export interface GameSave {
  version: 1
  slot: number
  racer: RacerAppearance
  car: CarCustomization
  chapter: Chapter
  room: RoomId
  inventory: ItemId[]
  flags: AdventureFlags
  upgrades: Upgrades
  trophyPieces: number
  neverFail: boolean
  muted: boolean
  updatedAt: number
}

export interface SlotSummary {
  slot: number
  empty: boolean
  save?: GameSave
}

export interface SpeechEvent {
  speaker: SpeakerId
  text: string
}

export interface AdventureResult {
  save: GameSave
  speech: SpeechEvent[]
  sfx?: string
  talkie?: TalkieState | null
  open?: 'customizer' | 'race' | 'puzzle' | 'podium' | 'creator'
  raceTrack?: TrackId
  puzzleId?: PuzzleId
  highlight?: string
}

export const SAVE_SLOT_COUNT = 4
export const STORAGE_KEY = 'monster-garage-championship-saves-v1'
export const ACTIVE_SLOT_KEY = 'monster-garage-active-slot-v1'
