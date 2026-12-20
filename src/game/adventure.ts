import { cloneSave } from '../save/storage'
import type {
  AdventureResult,
  DialogueChoice,
  GameSave,
  ItemId,
  RoomId,
  SpeechEvent,
  TalkieState,
  TrackId,
  Verb,
} from '../types'
import {
  EXIT_DESTINATIONS,
  ITEM_LABELS,
  ROOM_ANNOUNCEMENTS,
  ROOM_CHAPTER,
  hotspotById,
} from '../data/rooms'

function say(speaker: SpeechEvent['speaker'], text: string): SpeechEvent {
  return { speaker, text }
}

function talkie(speaker: TalkieState['speaker'], line: string, choices?: DialogueChoice[]): TalkieState {
  return { speaker, line, choices }
}

function addItem(save: GameSave, item: ItemId): void {
  if (!save.inventory.includes(item)) save.inventory.push(item)
}

function removeItem(save: GameSave, item: ItemId): void {
  save.inventory = save.inventory.filter((i) => i !== item)
}

function has(save: GameSave, item: ItemId): boolean {
  return save.inventory.includes(item)
}

function result(
  save: GameSave,
  speech: SpeechEvent[],
  extra: Partial<AdventureResult> = {},
): AdventureResult {
  return { save, speech, ...extra }
}

function isSparky(hotspotId: string): boolean {
  return hotspotId === 'sparky' || hotspotId.startsWith('sparky')
}

function isViper(hotspotId: string): boolean {
  return hotspotId === 'viper' || hotspotId.startsWith('viper')
}

function isZiggy(hotspotId: string): boolean {
  return hotspotId === 'ziggy' || hotspotId.startsWith('ziggy')
}

function isPlayer(hotspotId: string): boolean {
  return hotspotId === 'playerSpot' || hotspotId.startsWith('playerSpot')
}

const SPARKY_CHOICES: DialogueChoice[] = [
  { id: 'hint', icon: 'star', spoken: 'Can you give me a clue?' },
  { id: 'race', icon: 'helmet', spoken: 'I am ready to race!' },
  { id: 'car', icon: 'car', spoken: 'Let\'s look at my supercar!' },
]

export function lookHotspot(save: GameSave, hotspotId: string): AdventureResult {
  return interact(save, 'look', hotspotId)
}

export function travel(saveIn: GameSave, hotspotId: string): AdventureResult {
  const save = cloneSave(saveIn)
  const dest = EXIT_DESTINATIONS[hotspotId]
  if (!dest) {
    return result(save, [say('narrator', 'That door is not open yet.')])
  }
  if (ROOM_CHAPTER[dest] > save.chapter) {
    return result(save, [say('sparky', 'Not yet! Finish this chapter first.')])
  }
  save.room = dest
  return result(save, [say('narrator', ROOM_ANNOUNCEMENTS[dest])], { sfx: 'tap' })
}

export function interact(
  saveIn: GameSave,
  verb: Verb,
  hotspotId: string,
  selectedItem?: ItemId | null,
): AdventureResult {
  const save = cloneSave(saveIn)
  const name = save.racer.name
  const f = save.flags

  if (EXIT_DESTINATIONS[hotspotId]) {
    return travel(saveIn, hotspotId)
  }

  const spokenLook: Record<string, string> = {
    toolbox: 'A shiny red toolbox! Something fun might be hiding inside.',
    workbench: 'A busy workbench full of tools and gears.',
    workbenchLocker: 'The Parts Locker workbench is covered with shiny tools.',
    wrench: f.foundWrench ? 'The locker floor is tidy now.' : 'A shiny wrench is sitting on the locker floor!',
    horn: f.foundHorn ? 'The toolbox is open.' : 'A bright honk horn is peeking out of the toolbox!',
    windup: f.foundWindup ? 'The workbench is clear.' : 'A little wind-up key is glittering on the tool workbench!',
    dino: f.wokeDino ? 'The robo-dino is awake and smiling. The gate is open!' : 'A sleepy robo-dino is snoring in front of the track gate.',
    gate: f.wokeDino ? 'The glowing track gate is open. Time to race!' : 'The track gate is locked while the robo-dino sleeps.',
    sparky: 'Chief Sparky, the warm garage boss with the orange cap.',
    sparkyPaint: 'Chief Sparky is checking the paint bay.',
    sparkyDyno: 'Chief Sparky is watching the dyno gauges.',
    sparkyBay: 'Chief Sparky is waiting on the Shark Bay paddock.',
    sparkyHall: 'Chief Sparky is smiling in the Hall of Champions.',
    sparkyPodium: 'Chief Sparky is cheering from the podium.',
    bolt: 'Bolt the Pit-Bot, a goofy helper who loves jokes.',
    playerSpot: `That is you, ${name}, ready to race!`,
    playerSpotLocker: `That is you, ${name}, ready to race!`,
    playerSpotPaint: `That is you, ${name}, ready to race!`,
    playerSpotDyno: `That is you, ${name}, ready to race!`,
    playerSpotBay: `That is you, ${name}, ready to race!`,
    playerSpotHall: `That is you, ${name}, ready to race!`,
    paintCans: 'Rainbow paint cans, ready for a super paint job!',
    bolts: f.matchedBolts ? 'The engine bolts are all matched. Nice tune-up!' : 'Colorful bolts and matching sockets. Red, blue, and yellow!',
    engine: f.installedTurbo ? 'The engine is purring with a shiny turbo!' : 'The race engine is waiting for a turbo charger.',
    lift: 'The customizer lift. Your sleek supercar can get a new look here!',
    truck: 'A giant monster truck. It looks like it borrowed something...',
    turbo: f.foundTurbo ? 'The turbo is already in your bag or on the engine.' : 'A turbo charger is waiting on the dyno floor after the speed test!',
    speedDial: 'A giant speed-dial console. The needle wants to go zoom!',
    turbine: 'The wind-tunnel turbine is glowing and spinning with warm air.',
    ziggy: 'Ziggy, a speedy friendly rival who always says good race!',
    ziggyDyno: 'Ziggy is watching the dyno test and cheering.',
    console: f.fixedGear ? 'The pit console is fixed and humming.' : 'The pit console is missing a golden gear.',
    gear: f.foundGear ? 'The paddock floor is clear.' : 'A loose golden gear is sitting on the Shark Bay deck!',
    trex: f.fixedGear ? 'The mechanical T-Rex is calm and waving!' : 'The mechanical T-Rex is chomping because a gear is loose!',
    shark: 'A giant mechanical shark is circling the glowing track.',
    sharkArch: 'The giant Shark Arch grins over the wooden paddock.',
    map: f.foundMap ? 'You already found the shortcut map.' : 'A papery shortcut map is sitting on the paddock deck!',
    trophyCaseLeft: 'Classic supercars and gold cups shine in the left trophy cases.',
    trophyCaseRight: 'More champion cars sparkle in the right trophy cases.',
    banner: 'The Championship Banner hangs under the ceiling loops.',
    trophyStand: 'The golden championship podium, ready for a winner!',
    pieces: f.assembledCup ? 'The Championship Cup is shining!' : 'Three trophy pieces are waiting to snap together.',
    viper: 'Viper Vance, the flashy champ with star sunglasses.',
    viperBay: 'Viper Vance is posing on the Shark Bay paddock.',
    viperHall: 'Viper Vance is waiting in the Hall of Champions.',
    exitLocker: 'A glowing arrow points to the Parts and Tool Locker.',
    exitGarage: 'A glowing arrow points back to the Garage Floor.',
    exitDyno: 'A glowing arrow points to the Turbo Dyno and Wind Tunnel.',
    exitPaint: 'A glowing arrow points back to the Paint and Turbo Bay.',
    exitArena: 'A glowing arrow points to the Stunt Arena Overlook.',
    exitBay: 'A glowing arrow points back to Shark Bay Paddock.',
    exitPodium: 'The glowing center archway leads to the Championship Podium.',
    exitHall: 'A glowing arrow points back to the Hall of Champions.',
  }

  if (verb === 'look') {
    const line = spokenLook[hotspotId] ?? 'You look around the Monster Garage.'
    return result(save, [say('narrator', line)])
  }

  if (verb === 'talk') {
    return talkTo(save, hotspotId)
  }

  if (verb === 'grab') {
    return grab(save, hotspotId)
  }

  return applyItemUse(save, hotspotId, selectedItem ?? null)
}

function talkTo(save: GameSave, hotspotId: string): AdventureResult {
  const name = save.racer.name
  const f = save.flags

  if (isSparky(hotspotId)) {
    f.metSparky = true
    if (save.chapter === 1 && !f.metBolt) {
      const line = `Welcome to the Monster Garage, ${name}! I am Chief Sparky. Bolt is in the Parts Locker and lost his wrench. Can you help?`
      return result(save, [say('sparky', line)], { talkie: talkie('sparky', line, SPARKY_CHOICES) })
    }
    if (save.chapter === 1 && f.gotTrackKey && !f.race1Done) {
      const line = `You found the track key, ${name}! Let\'s race the Rookie Loop!`
      return result(save, [say('sparky', line)], {
        talkie: talkie('sparky', line, [
          { id: 'race', icon: 'helmet', spoken: 'Let\'s race!' },
          { id: 'car', icon: 'car', spoken: 'Show me my car!' },
          { id: 'hint', icon: 'star', spoken: 'Any tips?' },
        ]),
      })
    }
    if (save.chapter === 3 && f.fixedGear && f.foundMap && !f.race3Done) {
      const line = `The arena is ready, ${name}! Let\'s race the Monster Stunt Arena!`
      return result(save, [say('sparky', line)], {
        talkie: talkie('sparky', line, [
          { id: 'race', icon: 'helmet', spoken: 'Let\'s race!' },
          { id: 'hint', icon: 'star', spoken: 'Any tips?' },
          { id: 'car', icon: 'car', spoken: 'Show me my car!' },
        ]),
      })
    }
    if (save.chapter === 4 && f.assembledCup && !f.race4Done) {
      const line = `The cup is ready, ${name}! Step through the archway, talk to Viper, and race for the championship!`
      return result(save, [say('sparky', line)], { talkie: talkie('sparky', line, SPARKY_CHOICES) })
    }
    if (f.champion) {
      const line = `${name}, Champion Racer! We are so proud of you!`
      return result(save, [say('sparky', line)], { talkie: talkie('sparky', line) })
    }
    const line = `You are doing great, ${name}! Look around, talk to friends, and tap sparkly things.`
    return result(save, [say('sparky', line)], { talkie: talkie('sparky', line, SPARKY_CHOICES) })
  }

  if (hotspotId === 'bolt') {
    f.metBolt = true
    if (!f.returnedWrench) {
      const line = 'Beep boop! I lost my wrench! It was in the Parts Locker... I think. Can you find it?'
      return result(save, [say('bolt', line)], {
        talkie: talkie('bolt', line, [
          { id: 'help', icon: 'wrench', spoken: 'I will find your wrench!' },
          { id: 'joke', icon: 'star', spoken: 'Tell me a joke!' },
          { id: 'hint', icon: 'helmet', spoken: 'Where should I look?' },
        ]),
      })
    }
    const line = 'Thanks for my wrench! The sleepy robo-dino is guarding the track key. A honk or a wind-up key will wake it!'
    return result(save, [say('bolt', line)], { talkie: talkie('bolt', line) })
  }

  if (hotspotId === 'dino') {
    if (!f.wokeDino) {
      const line = 'Zzzzz... the robo-dino is too sleepy to talk.'
      return result(save, [say('narrator', line)], { sfx: 'yawn' })
    }
    const line = 'Yawn! I am awake! The track key is yours, little racer!'
    return result(save, [say('narrator', line)])
  }

  if (isZiggy(hotspotId)) {
    if (save.chapter >= 2 && f.installedTurbo && !f.race2Done) {
      const line = `Hey ${name}! Race me in the Turbo Tunnel? Good race either way!`
      return result(save, [say('ziggy', line)], {
        talkie: talkie('ziggy', line, [
          { id: 'race', icon: 'helmet', spoken: 'Let\'s race!' },
          { id: 'car', icon: 'car', spoken: 'Cool car!' },
          { id: 'star', icon: 'star', spoken: 'Good luck!' },
        ]),
      })
    }
    const line = `Hi ${name}! I love fast loops and boost pads. Good race!`
    return result(save, [say('ziggy', line)], { talkie: talkie('ziggy', line) })
  }

  if (isViper(hotspotId)) {
    if (save.chapter === 4 && f.assembledCup && !f.race4Done) {
      const line = `So you made it, ${name}. I am Viper Vance, the champ. Show me your best race!`
      return result(save, [say('viper', line)], {
        talkie: talkie('viper', line, [
          { id: 'race', icon: 'trophy', spoken: 'I am ready!' },
          { id: 'car', icon: 'car', spoken: 'Check out my car!' },
          { id: 'star', icon: 'star', spoken: 'May the best racer win!' },
        ]),
      })
    }
    if (f.champion) {
      const line = `Good race, ${name}. You earned that cup. Champion!`
      return result(save, [say('viper', line)], { talkie: talkie('viper', line) })
    }
    const line = 'I am Viper Vance. The championship is mine... unless you can beat me!'
    return result(save, [say('viper', line)], { talkie: talkie('viper', line) })
  }

  if (hotspotId === 'truck') {
    const line = 'The monster truck rumbles, "I only borrowed the turbo for a minute!"'
    return result(save, [say('narrator', line)])
  }

  if (hotspotId === 'trex') {
    const line = f.fixedGear ? 'The T-Rex gives a happy metal roar!' : 'Chomp chomp! Fix my golden gear, please!'
    return result(save, [say('narrator', line)], { sfx: 'chomp' })
  }

  if (hotspotId === 'shark' || hotspotId === 'sharkArch') {
    const line = 'The shark splashes and grins. It looks playful, not scary!'
    return result(save, [say('narrator', line)])
  }

  if (hotspotId === 'turbine' || hotspotId === 'speedDial') {
    const line = hotspotId === 'turbine'
      ? 'Whoosh! The wind tunnel hums like a giant friendly fan.'
      : 'The speed dial wiggles and says, "Let\'s test that turbo!"'
    return result(save, [say('narrator', line)])
  }

  return lookHotspot(save, hotspotId)
}

function grab(save: GameSave, hotspotId: string): AdventureResult {
  const f = save.flags
  const name = save.racer.name

  if ((hotspotId === 'wrench' || hotspotId === 'workbenchLocker') && save.chapter === 1 && !f.foundWrench) {
    f.foundWrench = true
    addItem(save, 'wrench')
    const line = 'You found Bolt\'s wrench! Give it back to Bolt.'
    return result(save, [say('player', line)], { sfx: 'clank' })
  }

  if (hotspotId === 'horn' && save.chapter === 1 && !f.foundHorn) {
    f.foundHorn = true
    addItem(save, 'horn')
    return result(save, [say('player', 'You grabbed the honk horn! Honk honk!')], { sfx: 'horn' })
  }

  if ((hotspotId === 'windup' || hotspotId === 'workbenchLocker') && save.chapter === 1 && !f.foundWindup && !f.wokeDino) {
    f.foundWindup = true
    addItem(save, 'windupKey')
    return result(save, [say('player', 'You found the wind-up key!')], { sfx: 'sparkle' })
  }

  if (hotspotId === 'gate' && f.wokeDino && !f.gotTrackKey) {
    f.gotTrackKey = true
    addItem(save, 'trackKey')
    return result(save, [say('player', `You got the track key, ${name}!`)], { sfx: 'sparkle' })
  }

  if (hotspotId === 'turbo' && save.chapter === 2 && f.matchedBolts && !f.foundTurbo) {
    f.foundTurbo = true
    addItem(save, 'turboCharger')
    return result(save, [say('player', 'You found the turbo charger after the dyno test!')], { sfx: 'sparkle' })
  }

  if (hotspotId === 'gear' && save.chapter === 3 && !f.foundGear) {
    f.foundGear = true
    addItem(save, 'goldenGear')
    return result(save, [say('player', 'You grabbed the loose golden gear!')], { sfx: 'clank' })
  }

  if (hotspotId === 'map' && save.chapter === 3 && f.fixedGear && !f.foundMap) {
    f.foundMap = true
    addItem(save, 'shortcutMap')
    save.upgrades.stuntWings = true
    return result(save, [say('sparky', 'You found the shortcut map! Stunt wings unlocked!')], { sfx: 'sparkle' })
  }

  if (hotspotId === 'toolbox' && save.chapter === 1 && !f.foundHorn) {
    return grab(save, 'horn')
  }

  const label = ITEM_LABELS[(hotspotId as ItemId)] ?? hotspotById(hotspotId)?.label ?? 'that'
  return result(save, [say('narrator', `You cannot grab ${label} right now. Try looking or talking!`)])
}

function applyItemUse(save: GameSave, hotspotId: string, selectedItem: ItemId | null): AdventureResult {
  const f = save.flags
  const name = save.racer.name

  if (hotspotId === 'lift' || isPlayer(hotspotId)) {
    f.openedCustomizer = true
    return result(save, [say('sparky', 'Welcome to the supercar customizer! Pick colors, flames, and wheels!')], {
      open: 'customizer',
    })
  }

  if (hotspotId === 'bolt' && (selectedItem === 'wrench' || has(save, 'wrench')) && !f.returnedWrench) {
    f.returnedWrench = true
    removeItem(save, 'wrench')
    const line = 'Yay! My wrench! Thank you! Now wake the sleepy robo-dino to get the track key.'
    return result(save, [say('bolt', line)], { sfx: 'clank', talkie: talkie('bolt', line) })
  }

  if (hotspotId === 'dino' && !f.wokeDino) {
    const canHorn = selectedItem === 'horn' || has(save, 'horn')
    const canKey = selectedItem === 'windupKey' || has(save, 'windupKey')
    if (canHorn || canKey) {
      f.wokeDino = true
      if (canHorn) removeItem(save, 'horn')
      if (canKey) removeItem(save, 'windupKey')
      const line = 'Honk! The robo-dino yawns, stretches, and the track gate glows open!'
      return result(save, [say('narrator', line)], { sfx: 'horn' })
    }
    return result(save, [say('sparky', 'The dino is sleepy. Find a horn or a wind-up key first!')])
  }

  if (hotspotId === 'gate' && (selectedItem === 'trackKey' || has(save, 'trackKey')) && f.gotTrackKey && !f.race1Done) {
    return result(save, [say('announcer', `Rookie Loop! Ready, ${name}?`)], { open: 'race', raceTrack: 'rookie' })
  }

  if (hotspotId === 'bolts' && save.chapter === 2) {
    if (f.matchedBolts) return result(save, [say('narrator', 'The bolts are already matched!')])
    return result(save, [say('sparky', 'Match each bolt to the same color socket!')], { open: 'puzzle', puzzleId: 'bolts' })
  }

  if ((hotspotId === 'speedDial' || hotspotId === 'turbine') && save.chapter === 2 && f.matchedBolts && !f.foundTurbo) {
    return grab(save, 'turbo')
  }

  if (hotspotId === 'engine' && (selectedItem === 'turboCharger' || has(save, 'turboCharger')) && !f.installedTurbo) {
    f.installedTurbo = true
    save.upgrades.turbo = true
    removeItem(save, 'turboCharger')
    return result(save, [say('bolt', 'Turbo installed! Feel that boost!')], { sfx: 'turbo' })
  }

  if ((hotspotId === 'console' || hotspotId === 'trex') && (selectedItem === 'goldenGear' || has(save, 'goldenGear')) && !f.fixedGear) {
    f.fixedGear = true
    removeItem(save, 'goldenGear')
    return result(save, [say('sparky', 'The golden gear clicks in. The T-Rex is happy again!')], { sfx: 'clank' })
  }

  if ((hotspotId === 'console' || hotspotId === 'trex') && f.fixedGear && f.foundMap && !f.race3Done) {
    return result(save, [say('announcer', `Stunt Arena! Ready, ${name}?`)], { open: 'race', raceTrack: 'stunt' })
  }

  if ((hotspotId === 'pieces' || hotspotId === 'trophyStand' || hotspotId === 'banner') && save.chapter === 4 && !f.assembledCup) {
    return result(save, [say('sparky', 'Tap the three trophy pieces to snap the cup together!')], {
      open: 'puzzle',
      puzzleId: 'trophy',
    })
  }

  if (hotspotId === 'trophyStand' && f.assembledCup && !f.race4Done) {
    return talkTo(save, 'viper')
  }

  if (isSparky(hotspotId) || isZiggy(hotspotId) || isViper(hotspotId) || hotspotId === 'bolt') {
    return talkTo(save, hotspotId)
  }

  if (selectedItem) {
    return result(save, [say('narrator', `That ${ITEM_LABELS[selectedItem]} does not go there. Try another spot!`)])
  }

  return result(save, [say('narrator', 'Try grabbing something first, or tap a friend to talk.')])
}

export function chooseDialogue(saveIn: GameSave, choiceId: string): AdventureResult {
  const save = cloneSave(saveIn)
  const name = save.racer.name
  if (choiceId === 'car') {
    save.flags.openedCustomizer = true
    return result(save, [say('player', 'Let\'s customize my supercar!')], { open: 'customizer', talkie: null })
  }
  if (choiceId === 'race') {
    const track = currentRaceTrack(save)
    if (track) {
      return result(save, [say('announcer', `Three, two, one... get ready, ${name}!`)], {
        open: 'race',
        raceTrack: track,
        talkie: null,
      })
    }
    return result(save, [say('sparky', 'Not yet! Finish the garage puzzle first.')], { talkie: null })
  }
  if (choiceId === 'hint' || choiceId === 'help') {
    return result(save, [say('sparky', 'Look for sparkles, and I will help if you get stuck!')], { talkie: null })
  }
  if (choiceId === 'joke') {
    return result(save, [say('bolt', 'Why did the car go to the doctor? It had a flat tire! Beep!')], { talkie: null, sfx: 'beep' })
  }
  if (choiceId === 'star') {
    return result(save, [say('player', 'Good race, friends!')], { talkie: null })
  }
  return result(save, [say('narrator', 'Okay!')], { talkie: null })
}

export function currentRaceTrack(save: GameSave): TrackId | null {
  if (save.chapter === 1 && save.flags.gotTrackKey && !save.flags.race1Done) return 'rookie'
  if (save.chapter === 2 && save.flags.installedTurbo && !save.flags.race2Done) return 'turbo'
  if (save.chapter === 3 && save.flags.fixedGear && save.flags.foundMap && !save.flags.race3Done) return 'stunt'
  if (save.chapter === 4 && save.flags.assembledCup && !save.flags.race4Done) return 'championship'
  return null
}

export function completePuzzle(saveIn: GameSave, puzzleId: 'bolts' | 'trophy'): AdventureResult {
  const save = cloneSave(saveIn)
  if (puzzleId === 'bolts') {
    save.flags.matchedBolts = true
    save.upgrades.sparkleSpeed = true
    addItem(save, 'redBolt')
    removeItem(save, 'redBolt')
    return result(save, [say('sparky', 'Perfect match! Sparkle speed unlocked! Now test the turbo in the Dyno Tunnel.')], {
      sfx: 'sparkle',
    })
  }
  save.flags.assembledCup = true
  save.inventory = save.inventory.filter((i) => i !== 'trophy1' && i !== 'trophy2' && i !== 'trophy3')
  addItem(save, 'championshipCup')
  return result(save, [say('announcer', `The Championship Cup is complete! Go get them, ${save.racer.name}!`)], {
    sfx: 'cheer',
  })
}

export function completeRace(saveIn: GameSave, track: TrackId): AdventureResult {
  const save = cloneSave(saveIn)
  const name = save.racer.name
  if (track === 'rookie') {
    save.flags.race1Done = true
    save.trophyPieces = 1
    save.chapter = 2
    save.room = 'paint'
    save.upgrades.gripWheels = true
    addItem(save, 'trophy1')
    return result(save, [say('announcer', `You did it, ${name}! Trophy piece one! Grip wheels unlocked!`)], {
      sfx: 'cheer',
    })
  }
  if (track === 'turbo') {
    save.flags.race2Done = true
    save.trophyPieces = 2
    save.chapter = 3
    save.room = 'sharkBay'
    addItem(save, 'trophy2')
    return result(save, [say('ziggy', `Good race, ${name}! Trophy piece two! Welcome to Shark Bay!`)], { sfx: 'cheer' })
  }
  if (track === 'stunt') {
    save.flags.race3Done = true
    save.trophyPieces = 3
    save.chapter = 4
    save.room = 'hall'
    addItem(save, 'trophy3')
    return result(save, [say('announcer', `Amazing stunts, ${name}! Trophy piece three! Welcome to the Hall of Champions!`)], {
      sfx: 'cheer',
    })
  }
  save.flags.race4Done = true
  save.flags.champion = true
  save.room = 'podium'
  return result(save, [say('announcer', `${name}, Champion Racer!`)], { sfx: 'fireworks', open: 'podium' })
}

export function applyCustomization(saveIn: GameSave): GameSave {
  const save = cloneSave(saveIn)
  save.flags.openedCustomizer = true
  return save
}

export function chapterLabel(chapter: number): string {
  switch (chapter) {
    case 1:
      return 'Rookie Day'
    case 2:
      return 'Paint and Turbo Bay'
    case 3:
      return 'Shark Bay Stunt Arena'
    default:
      return 'Monster Garage Championship'
  }
}

export function roomForHotspot(hotspotId: string): RoomId | null {
  return hotspotById(hotspotId)?.room ?? EXIT_DESTINATIONS[hotspotId] ?? null
}
