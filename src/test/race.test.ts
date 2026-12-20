import { describe, expect, it } from 'vitest'
import { DEFAULT_CAR, DYLAN_PRESET, EMPTY_UPGRADES } from '../game/defaults'
import {
  TRACKS,
  baseSpeed,
  boostPower,
  collectStar,
  createRaceState,
  hitHazard,
  jumpPower,
  racePlace,
  stepRace,
} from '../game/raceLogic'

const config = {
  track: 'rookie' as const,
  neverFail: true,
  upgrades: { ...EMPTY_UPGRADES },
  car: DEFAULT_CAR,
  playerName: DYLAN_PRESET.name,
}

describe('racing state and upgrades', () => {
  it('defines four tracks with kid-friendly race lengths', () => {
    expect(Object.keys(TRACKS)).toEqual(['rookie', 'turbo', 'stunt', 'championship'])
    expect(TRACKS.championship.loops).toBeGreaterThan(TRACKS.rookie.loops)
  })

  it('makes upgrades change speed, boost, and jump feel', () => {
    expect(baseSpeed({ ...EMPTY_UPGRADES, sparkleSpeed: true })).toBeGreaterThan(baseSpeed(EMPTY_UPGRADES))
    expect(boostPower({ ...EMPTY_UPGRADES, turbo: true })).toBeGreaterThan(boostPower(EMPTY_UPGRADES))
    expect(jumpPower({ ...EMPTY_UPGRADES, stuntWings: true })).toBeGreaterThan(jumpPower(EMPTY_UPGRADES))
  })

  it('counts down, steers, collects stars, and survives hazards', () => {
    let state = createRaceState(config)
    state = stepRace(state, config, { left: false, right: false, turbo: false, jump: false }, 3.1)
    expect(state.started).toBe(true)
    state = stepRace(state, config, { left: false, right: true, turbo: true, jump: true }, 0.2)
    expect(state.player.x).toBeGreaterThan(0)
    expect(state.jumping).toBe(true)
    state = collectStar(state)
    expect(state.stars).toBe(1)
    const slowed = hitHazard(state, 'trex')
    expect(slowed.player.speed).toBeLessThanOrEqual(state.player.speed)
    expect(racePlace(state)).toBeGreaterThanOrEqual(1)
  })

  it('lets Never-Fail Fun finish as a player win', () => {
    let state = createRaceState(config)
    state = { ...state, started: true, countdown: 0 }
    const finish = TRACKS.rookie.length * TRACKS.rookie.laps
    state = {
      ...state,
      player: { ...state.player, z: finish - 1, speed: 800 },
    }
    state = stepRace(state, config, { left: false, right: false, turbo: false, jump: false }, 0.05)
    expect(state.finished).toBe(true)
    expect(state.playerWon).toBe(true)
  })
})
