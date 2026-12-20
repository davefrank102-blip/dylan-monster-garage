import { describe, expect, it } from 'vitest'
import { createNewSave, DYLAN_PRESET } from '../game/defaults'
import { completePuzzle, completeRace, interact } from '../game/adventure'
import { nextHint } from '../game/hints'

function playChapter1() {
  let save = createNewSave(0, DYLAN_PRESET)
  save = interact(save, 'talk', 'sparky').save
  save = interact(save, 'talk', 'bolt').save
  save = interact(save, 'grab', 'wrench').save
  save = interact(save, 'use', 'bolt', 'wrench').save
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
    expect(save.trophyPieces).toBe(1)
    expect(save.upgrades.gripWheels).toBe(true)

    save = interact(save, 'use', 'lift').save
    save = completePuzzle(save, 'bolts').save
    save = interact(save, 'grab', 'turbo').save
    save = interact(save, 'use', 'engine', 'turboCharger').save
    expect(save.flags.installedTurbo).toBe(true)
    expect(save.upgrades.turbo).toBe(true)
    save = completeRace(save, 'turbo').save
    expect(save.chapter).toBe(3)
    expect(save.trophyPieces).toBe(2)

    save = interact(save, 'grab', 'gear').save
    save = interact(save, 'use', 'console', 'goldenGear').save
    save = interact(save, 'grab', 'map').save
    expect(save.flags.foundMap).toBe(true)
    expect(save.upgrades.stuntWings).toBe(true)
    save = completeRace(save, 'stunt').save
    expect(save.chapter).toBe(4)
    expect(save.trophyPieces).toBe(3)

    save = completePuzzle(save, 'trophy').save
    expect(save.flags.assembledCup).toBe(true)
    expect(save.inventory).toContain('championshipCup')
    const finale = completeRace(save, 'championship')
    expect(finale.save.flags.champion).toBe(true)
    expect(finale.speech[0].text).toContain('Champion Racer')
  })

  it('gives a useful hint for the current puzzle', () => {
    const save = createNewSave(0, DYLAN_PRESET)
    expect(nextHint(save).hotspotId).toBe('sparky')
  })
})
