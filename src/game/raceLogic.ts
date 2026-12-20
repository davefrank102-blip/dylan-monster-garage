import type { CarCustomization, TrackId, Upgrades } from '../types'

export interface RaceConfig {
  track: TrackId
  neverFail: boolean
  upgrades: Upgrades
  car: CarCustomization
  playerName: string
}

export interface RacerProgress {
  id: string
  name: string
  z: number
  x: number
  speed: number
  finished: boolean
  finishTime: number | null
}

export interface RaceState {
  track: TrackId
  time: number
  countdown: number
  started: boolean
  finished: boolean
  playerWon: boolean
  stars: number
  boost: number
  lap: number
  laps: number
  player: RacerProgress
  rivals: RacerProgress[]
  jumping: boolean
  jumpHeight: number
  flipped: boolean
  offTrack: boolean
  rescue: boolean
  lastCallout: string
}

export interface TrackInfo {
  id: TrackId
  name: string
  laps: number
  length: number
  rivalNames: string[]
  hasTrex: boolean
  hasShark: boolean
  hasCrusher: boolean
  loops: number
}

export const TRACKS: Record<TrackId, TrackInfo> = {
  rookie: {
    id: 'rookie',
    name: 'Rookie Loop',
    laps: 2,
    length: 2400,
    rivalNames: ['Bolt'],
    hasTrex: false,
    hasShark: false,
    hasCrusher: false,
    loops: 1,
  },
  turbo: {
    id: 'turbo',
    name: 'Turbo Tunnel',
    laps: 2,
    length: 2800,
    rivalNames: ['Ziggy'],
    hasTrex: false,
    hasShark: false,
    hasCrusher: false,
    loops: 2,
  },
  stunt: {
    id: 'stunt',
    name: 'Monster Stunt Arena',
    laps: 3,
    length: 3200,
    rivalNames: ['Ziggy', 'Viper'],
    hasTrex: true,
    hasShark: true,
    hasCrusher: false,
    loops: 2,
  },
  championship: {
    id: 'championship',
    name: 'Monster Garage Championship',
    laps: 3,
    length: 3600,
    rivalNames: ['Viper'],
    hasTrex: true,
    hasShark: true,
    hasCrusher: true,
    loops: 3,
  },
}

export function baseSpeed(upgrades: Upgrades): number {
  let speed = 420
  if (upgrades.sparkleSpeed) speed += 40
  if (upgrades.gripWheels) speed += 18
  return speed
}

export function boostPower(upgrades: Upgrades): number {
  return upgrades.turbo ? 220 : 150
}

export function jumpPower(upgrades: Upgrades): number {
  return upgrades.stuntWings ? 1.35 : 1
}

export function gripFactor(upgrades: Upgrades): number {
  return upgrades.gripWheels ? 1.25 : 1
}

export function createRaceState(config: RaceConfig): RaceState {
  const info = TRACKS[config.track]
  return {
    track: config.track,
    time: 0,
    countdown: 3,
    started: false,
    finished: false,
    playerWon: false,
    stars: 0,
    boost: 0.35,
    lap: 1,
    laps: info.laps,
    player: {
      id: 'player',
      name: config.playerName,
      z: 0,
      x: 0,
      speed: 0,
      finished: false,
      finishTime: null,
    },
    rivals: info.rivalNames.map((name, i) => ({
      id: `rival-${i}`,
      name,
      z: 40 + i * 30,
      x: i === 0 ? -0.25 : 0.28,
      speed: 0,
      finished: false,
      finishTime: null,
    })),
    jumping: false,
    jumpHeight: 0,
    flipped: false,
    offTrack: false,
    rescue: false,
    lastCallout: 'Three, two, one, GO!',
  }
}

export interface RaceInput {
  left: boolean
  right: boolean
  turbo: boolean
  jump: boolean
}

export function stepRace(state: RaceState, config: RaceConfig, input: RaceInput, dt: number): RaceState {
  const next: RaceState = {
    ...state,
    player: { ...state.player },
    rivals: state.rivals.map((r) => ({ ...r })),
  }
  if (next.finished) return next

  if (!next.started) {
    next.countdown -= dt
    if (next.countdown <= 0) {
      next.started = true
      next.countdown = 0
      next.lastCallout = 'GO!'
    }
    return next
  }

  next.time += dt
  const info = TRACKS[config.track]
  const finishZ = info.length * info.laps
  const cruise = baseSpeed(config.upgrades)
  const grip = gripFactor(config.upgrades)

  let steer = 0
  if (input.left) steer -= 1
  if (input.right) steer += 1
  next.player.x += steer * 1.6 * grip * dt
  next.player.x = Math.max(-1.35, Math.min(1.35, next.player.x))

  next.offTrack = Math.abs(next.player.x) > 1.05
  if (next.offTrack) {
    next.rescue = true
    next.player.x *= 0.92
    next.player.speed = Math.max(180, next.player.speed * 0.96)
    if (Math.abs(next.player.x) < 0.9) {
      next.offTrack = false
      next.rescue = false
    }
  }

  let target = cruise
  if (input.turbo && next.boost > 0) {
    target += boostPower(config.upgrades)
    next.boost = Math.max(0, next.boost - dt * 0.45)
    next.lastCallout = 'Turbo boost!'
  } else {
    next.boost = Math.min(1, next.boost + dt * 0.08)
  }

  if (input.jump && !next.jumping) {
    next.jumping = true
    next.jumpHeight = 0.01
    next.flipped = false
  }
  if (next.jumping) {
    next.jumpHeight += dt * 1.8 * jumpPower(config.upgrades)
    if (input.jump && next.jumpHeight > 0.35 && !next.flipped) {
      next.flipped = true
      next.boost = Math.min(1, next.boost + 0.25)
      next.lastCallout = 'Awesome flip!'
    }
    if (next.jumpHeight >= 1) {
      next.jumping = false
      next.jumpHeight = 0
    }
  }

  next.player.speed += (target - next.player.speed) * Math.min(1, dt * 2.4)
  next.player.z += next.player.speed * dt

  const lap = Math.min(info.laps, Math.floor(next.player.z / info.length) + 1)
  next.lap = lap

  for (const rival of next.rivals) {
    let rivalCruise = cruise * (config.neverFail ? 0.9 : 1.02)
    if (config.neverFail) {
      const gap = next.player.z - rival.z
      if (gap < -80) rivalCruise *= 0.82
      if (gap > 160) rivalCruise *= 1.08
      if (next.player.z > finishZ * 0.86 && rival.z > next.player.z) rivalCruise *= 0.78
    }
    rival.speed += (rivalCruise - rival.speed) * Math.min(1, dt * 1.8)
    rival.z += rival.speed * dt
    rival.x += Math.sin(next.time * 1.4 + rival.z * 0.01) * dt * 0.15
    rival.x = Math.max(-0.7, Math.min(0.7, rival.x))
    if (!rival.finished && rival.z >= finishZ) {
      rival.finished = true
      rival.finishTime = next.time
    }
  }

  if (!next.player.finished && next.player.z >= finishZ) {
    next.player.finished = true
    next.player.finishTime = next.time
    next.finished = true
    const rivalBest = Math.min(...next.rivals.map((r) => r.finishTime ?? Number.POSITIVE_INFINITY))
    next.playerWon = config.neverFail ? true : (next.player.finishTime ?? 0) <= rivalBest
    if (config.neverFail) next.playerWon = true
    next.lastCallout = next.playerWon
      ? `You did it, ${config.playerName}!`
      : `Good race, ${config.playerName}!`
  }

  return next
}

export function collectStar(state: RaceState): RaceState {
  return {
    ...state,
    stars: state.stars + 1,
    boost: Math.min(1, state.boost + 0.12),
    lastCallout: 'Flame star!',
  }
}

export function hitHazard(state: RaceState, kind: 'trex' | 'shark' | 'crusher'): RaceState {
  const call = kind === 'shark' ? 'Splash! Silly shark!' : kind === 'crusher' ? 'Boing! Crusher bump!' : 'Chomp! Funny bounce!'
  return {
    ...state,
    player: { ...state.player, speed: Math.max(160, state.player.speed * 0.62) },
    lastCallout: call,
  }
}

export function racePlace(state: RaceState): number {
  const ahead = state.rivals.filter((r) => r.z > state.player.z).length
  return ahead + 1
}
