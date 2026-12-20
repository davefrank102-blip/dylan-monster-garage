import type {
  AdventureFlags,
  CarCustomization,
  GameSave,
  RacerAppearance,
  Upgrades,
} from '../types'

export const SKIN_TONES: { id: RacerAppearance['skin']; label: string; color: string }[] = [
  { id: 'porcelain', label: 'Porcelain', color: '#f6d7c3' },
  { id: 'light', label: 'Light', color: '#e8b894' },
  { id: 'tan', label: 'Tan', color: '#d0956a' },
  { id: 'olive', label: 'Olive', color: '#b07a4a' },
  { id: 'brown', label: 'Brown', color: '#8a5532' },
  { id: 'deep', label: 'Deep', color: '#5a321c' },
]

export const HAIR_STYLES: { id: RacerAppearance['hairStyle']; label: string }[] = [
  { id: 'short', label: 'Short hair' },
  { id: 'spiky', label: 'Spiky hair' },
  { id: 'curly', label: 'Curly hair' },
  { id: 'wavy', label: 'Wavy long hair' },
  { id: 'ponytail', label: 'Ponytail' },
  { id: 'buzz', label: 'Buzz cut' },
]

export const HAIR_COLORS: { id: RacerAppearance['hairColor']; label: string; color: string }[] = [
  { id: 'black', label: 'Black hair', color: '#1b1410' },
  { id: 'brown', label: 'Brown hair', color: '#5a3318' },
  { id: 'blonde', label: 'Blonde hair', color: '#e2c06a' },
  { id: 'red', label: 'Red hair', color: '#b33a1a' },
  { id: 'auburn', label: 'Auburn hair', color: '#8a3d1f' },
  { id: 'silver', label: 'Silver hair', color: '#c9cdd4' },
]

export const JACKET_COLORS: { id: RacerAppearance['jacketColor']; label: string; color: string }[] = [
  { id: 'flame-red', label: 'Flame red jacket', color: '#d62828' },
  { id: 'electric-blue', label: 'Electric blue jacket', color: '#1f6bff' },
  { id: 'lime', label: 'Lime jacket', color: '#6ad12a' },
  { id: 'gold', label: 'Gold jacket', color: '#e0b000' },
  { id: 'purple', label: 'Purple jacket', color: '#7b3fe4' },
  { id: 'midnight', label: 'Midnight jacket', color: '#1b2433' },
]

export const HELMET_COLORS: { id: RacerAppearance['helmetColor']; label: string; color: string }[] = [
  { id: 'red', label: 'Red helmet', color: '#e23b2f' },
  { id: 'blue', label: 'Blue helmet', color: '#2a6dff' },
  { id: 'orange', label: 'Orange helmet', color: '#ff7a18' },
  { id: 'white', label: 'White helmet', color: '#f4f1ea' },
  { id: 'black', label: 'Black helmet', color: '#1a1a1a' },
  { id: 'gold', label: 'Gold helmet', color: '#e0b000' },
]

export const VISOR_COLORS: { id: RacerAppearance['visorColor']; label: string; color: string }[] = [
  { id: 'smoke', label: 'Smoke visor', color: '#2b3340' },
  { id: 'gold', label: 'Gold visor', color: '#d4a017' },
  { id: 'blue', label: 'Blue visor', color: '#3aa0ff' },
  { id: 'green', label: 'Green visor', color: '#2ecc71' },
  { id: 'rainbow', label: 'Rainbow visor', color: '#ff4fd8' },
]

export const BODY_COLORS: { id: CarCustomization['bodyColor']; label: string; color: string }[] = [
  { id: 'electric-blue', label: 'Electric blue', color: '#1f6bff' },
  { id: 'blazing-red', label: 'Blazing red', color: '#e23b2f' },
  { id: 'hot-orange', label: 'Hot orange', color: '#ff7a18' },
  { id: 'neon-lime', label: 'Neon lime', color: '#7CFF2A' },
  { id: 'solar-yellow', label: 'Solar yellow', color: '#ffd21f' },
  { id: 'royal-purple', label: 'Royal purple', color: '#7b3fe4' },
  { id: 'pearl-white', label: 'Pearl white', color: '#f4f1ea' },
  { id: 'midnight-black', label: 'Midnight black', color: '#1a1a1a' },
]

export const PATTERNS: { id: CarCustomization['pattern']; label: string }[] = [
  { id: 'flames', label: 'Classic flames' },
  { id: 'stripes', label: 'Twin racing stripes' },
  { id: 'lightning', label: 'Lightning bolts' },
  { id: 'checkered', label: 'Checkered sides' },
  { id: 'starburst', label: 'Star burst' },
  { id: 'clean', label: 'Clean paint' },
]

export const SPOILERS: { id: CarCustomization['spoiler']; label: string }[] = [
  { id: 'none', label: 'No spoiler' },
  { id: 'lip', label: 'Street lip wing' },
  { id: 'gt', label: 'Twin-turbo GT wing' },
  { id: 'rocket', label: 'Rocket-fin wing' },
  { id: 'hyper', label: 'Glowing hyper-wing' },
]

export const WHEELS: { id: CarCustomization['wheels']; label: string }[] = [
  { id: 'chrome', label: 'Classic chrome five-spoke' },
  { id: 'orange', label: 'Blazing orange rims' },
  { id: 'neon', label: 'Neon glow rims' },
  { id: 'gold', label: 'Gold champion rims' },
  { id: 'turbo', label: 'Turbo-fan rims' },
]

export const RACE_NUMBERS = ['1', '5', '7', '10', '24', '55', '77', '99']

export const DYLAN_PRESET: RacerAppearance = {
  name: 'Dylan Frank',
  skin: 'tan',
  hairStyle: 'spiky',
  hairColor: 'brown',
  jacketColor: 'flame-red',
  helmetColor: 'red',
  visorColor: 'smoke',
}

export const DEFAULT_CAR: CarCustomization = {
  bodyColor: 'electric-blue',
  pattern: 'flames',
  number: '7',
  spoiler: 'lip',
  wheels: 'chrome',
}

export const EMPTY_FLAGS: AdventureFlags = {
  metSparky: false,
  metBolt: false,
  foundWrench: false,
  returnedWrench: false,
  foundHorn: false,
  foundWindup: false,
  wokeDino: false,
  gotTrackKey: false,
  race1Done: false,
  openedCustomizer: false,
  matchedBolts: false,
  foundTurbo: false,
  installedTurbo: false,
  race2Done: false,
  foundGear: false,
  fixedGear: false,
  foundMap: false,
  race3Done: false,
  assembledCup: false,
  race4Done: false,
  champion: false,
}

export const EMPTY_UPGRADES: Upgrades = {
  turbo: false,
  gripWheels: false,
  sparkleSpeed: false,
  stuntWings: false,
}

export function createNewSave(slot: number, racer: RacerAppearance): GameSave {
  return {
    version: 1,
    slot,
    racer: { ...racer, name: racer.name.trim() || 'Racer' },
    car: { ...DEFAULT_CAR },
    chapter: 1,
    room: 'garage',
    inventory: [],
    flags: { ...EMPTY_FLAGS },
    upgrades: { ...EMPTY_UPGRADES },
    trophyPieces: 0,
    neverFail: true,
    muted: false,
    updatedAt: Date.now(),
  }
}

export function bodyColorHex(id: CarCustomization['bodyColor']): string {
  return BODY_COLORS.find((c) => c.id === id)?.color ?? '#1f6bff'
}

export function skinHex(id: RacerAppearance['skin']): string {
  return SKIN_TONES.find((c) => c.id === id)?.color ?? '#d0956a'
}

export function hairHex(id: RacerAppearance['hairColor']): string {
  return HAIR_COLORS.find((c) => c.id === id)?.color ?? '#5a3318'
}

export function jacketHex(id: RacerAppearance['jacketColor']): string {
  return JACKET_COLORS.find((c) => c.id === id)?.color ?? '#d62828'
}

export function helmetHex(id: RacerAppearance['helmetColor']): string {
  return HELMET_COLORS.find((c) => c.id === id)?.color ?? '#e23b2f'
}

export function visorHex(id: RacerAppearance['visorColor']): string {
  return VISOR_COLORS.find((c) => c.id === id)?.color ?? '#2b3340'
}

export function wheelHex(id: CarCustomization['wheels']): string {
  switch (id) {
    case 'orange':
      return '#ff7a18'
    case 'neon':
      return '#39ff14'
    case 'gold':
      return '#e0b000'
    case 'turbo':
      return '#7ad7ff'
    default:
      return '#d9dee8'
  }
}
