import { describe, expect, it } from 'vitest'
import { createNewSave, DYLAN_PRESET } from '../game/defaults'
import { completePuzzle, completeRace, interact, travel } from '../game/adventure'
import { nextHint } from '../game/hints'
import { ALL_ROOMS, CHAPTER_ROOMS, HOTSPOTS, ROOM_ACTORS, ROOM_BACKGROUNDS } from '../data/rooms'

function playChapter1() {
  let save = createNewSave(0, DYLAN_PRESET)
  save = interact(save, 'talk', 'sparky').save
  save = travel(save, 'exitLocker').save
  save = interact(save, 'talk', 'bolt').save
  save = interact(save, 'grab', 'wrench').save
  save = interact(save, 'use', 'bolt', 'wrench').save
  save = interact(save, 'grab', 'windup').save
  save = travel(save, 'exitGarage').save
  save = interact(save, 'grab', 'horn').save
  save = interact(save, 'use', 'dino', 'horn').save
  save = interact(save, 'grab', 'gate').save
  return save
}

describe('adventure puzzle progression', () => {
  it('walks chapter 1 from wrench to track key', () => {
    const save = playChapter1()
    expect(save.flags.returnedWrench).toBe(true)
    expect(save.flags.wokeDino).toBe(true)
    expect(save.flags.gotTrackKey).toBe(true)
    expect(save.inventory).toContain('trackKey')
    const race = interact(save, 'use', 'gate', 'trackKey')
    expect(race.open).toBe('race')
    expect(race.raceTrack).toBe('rookie')
  })

  it('advances through all four chapters and awards the cup', () => {
    let save = playChapter1()
    save = completeRace(save, 'rookie').save
    expect(save.chapter).toBe(2)
    expect(save.room).toBe('paint')
    expect(save.trophyPieces).toBe(1)
    expect(save.upgrades.gripWheels).toBe(true)

    save = interact(save, 'use', 'lift').save
    save = completePuzzle(save, 'bolts').save
    save = travel(save, 'exitDyno').save
    expect(save.room).toBe('dyno')
    save = interact(save, 'grab', 'turbo').save
    save = travel(save, 'exitPaint').save
    save = interact(save, 'use', 'engine', 'turboCharger').save
    expect(save.flags.installedTurbo).toBe(true)
    expect(save.upgrades.turbo).toBe(true)
    save = completeRace(save, 'turbo').save
    expect(save.chapter).toBe(3)
    expect(save.room).toBe('sharkBay')
    expect(save.trophyPieces).toBe(2)

    save = interact(save, 'grab', 'gear').save
    save = travel(save, 'exitArena').save
    save = interact(save, 'use', 'console', 'goldenGear').save
    save = travel(save, 'exitBay').save
    save = interact(save, 'grab', 'map').save
    expect(save.flags.foundMap).toBe(true)
    expect(save.upgrades.stuntWings).toBe(true)
    save = completeRace(save, 'stunt').save
    expect(save.chapter).toBe(4)
    expect(save.room).toBe('hall')
    expect(save.trophyPieces).toBe(3)

    save = completePuzzle(save, 'trophy').save
    expect(save.flags.assembledCup).toBe(true)
    expect(save.inventory).toContain('championshipCup')
    save = travel(save, 'exitPodium').save
    expect(save.room).toBe('podium')
    const finale = completeRace(save, 'championship')
    expect(finale.save.flags.champion).toBe(true)
    expect(finale.speech[0].text).toContain('Champion Racer')
  })

  it('gives a useful hint for the current puzzle', () => {
    const save = createNewSave(0, DYLAN_PRESET)
    expect(nextHint(save).hotspotId).toBe('sparky')
  })
})

describe('eight-room adventure navigation', () => {
  it('defines eight painted rooms with two connected rooms per chapter', () => {
    expect(ALL_ROOMS).toHaveLength(8)
    expect(Object.keys(ROOM_BACKGROUNDS)).toHaveLength(8)
    expect(CHAPTER_ROOMS[1]).toEqual(['garage', 'locker'])
    expect(CHAPTER_ROOMS[2]).toEqual(['paint', 'dyno'])
    expect(CHAPTER_ROOMS[3]).toEqual(['sharkBay', 'arena'])
    expect(CHAPTER_ROOMS[4]).toEqual(['hall', 'podium'])
    for (const room of ALL_ROOMS) {
      expect(HOTSPOTS.some((spot) => spot.room === room)).toBe(true)
    }
  })

  it('lets the player walk back and forth between chapter rooms', () => {
    let save = createNewSave(0, DYLAN_PRESET)
    save = travel(save, 'exitLocker').save
    expect(save.room).toBe('locker')
    save = travel(save, 'exitGarage').save
    expect(save.room).toBe('garage')

    save = completeRace(playChapter1(), 'rookie').save
    save = travel(save, 'exitDyno').save
    expect(save.room).toBe('dyno')
    save = travel(save, 'exitPaint').save
    expect(save.room).toBe('paint')
  })

  it('keeps standing characters on open floor with feet at or above 84 percent', () => {
    for (const [room, actors] of Object.entries(ROOM_ACTORS)) {
      if (room === 'arena') {
        expect(actors).toHaveLength(0)
        continue
      }
      for (const actor of actors) {
        if (room === 'podium' && actor.sprite === 'player') {
          expect(actor.feetY).toBeGreaterThanOrEqual(71)
          expect(actor.feetY).toBeLessThanOrEqual(78)
          continue
        }
        expect(actor.feetY).toBeLessThanOrEqual(84)
      }
    }
    expect(ROOM_ACTORS.garage.some((actor) => actor.sprite === 'bolt')).toBe(false)
    expect(ROOM_ACTORS.locker.some((actor) => actor.sprite === 'bolt')).toBe(true)
  })

  it('points chapter 1 hints toward the Parts Locker after meeting Sparky', () => {
    let save = createNewSave(0, DYLAN_PRESET)
    save = interact(save, 'talk', 'sparky').save
    expect(nextHint(save).hotspotId).toBe('exitLocker')
  })
})
