import type { GameSave } from '../types'
import { hotspotById } from '../data/rooms'

export interface Hint {
  hotspotId: string
  line: string
}

const ROOM_EXITS: Record<string, string> = {
  garage: 'exitLocker',
  locker: 'exitGarage',
  paint: 'exitDyno',
  dyno: 'exitPaint',
  sharkBay: 'exitArena',
  arena: 'exitBay',
  hall: 'exitPodium',
  podium: 'exitHall',
}

function inRoomHint(save: GameSave, hotspotId: string, line: string): Hint {
  const spot = hotspotById(hotspotId)
  if (spot && spot.room !== save.room) {
    const exitId = ROOM_EXITS[save.room]
    if (exitId) {
      return { hotspotId: exitId, line: `${line} Tap the glowing arrow to go there!` }
    }
  }
  return { hotspotId, line }
}

export function nextHint(save: GameSave): Hint {
  const f = save.flags
  const name = save.racer.name

  if (save.chapter === 1) {
    if (!f.metSparky) return inRoomHint(save, 'sparky', `Hi ${name}! Tap Chief Sparky and then the speech bubble to say hello.`)
    if (!f.metBolt) return inRoomHint(save, 'bolt', 'Bolt is waiting in the Parts Locker. Talk to the friendly Pit-Bot!')
    if (!f.foundWrench) return inRoomHint(save, 'wrench', 'Look in the Parts Locker. Bolt\'s shiny wrench is waiting for you!')
    if (!f.returnedWrench) return inRoomHint(save, 'bolt', 'Tap the wrench in your bag, then tap Bolt to give it back.')
    if (!f.foundHorn && !f.foundWindup) {
      return inRoomHint(save, 'windup', 'Grab the wind-up key from the locker workbench, or the horn from the red toolbox.')
    }
    if (!f.wokeDino) return inRoomHint(save, 'dino', 'Use the horn or the wind-up key on the sleepy robo-dino!')
    if (!f.gotTrackKey) return inRoomHint(save, 'gate', 'The gate is awake! Grab the glowing track key.')
    if (!f.race1Done) return inRoomHint(save, 'gate', 'Use the track key on the gate and let\'s race the Rookie Loop!')
  }

  if (save.chapter === 2) {
    if (!f.openedCustomizer) return inRoomHint(save, 'lift', 'Tap your supercar on the lift, or the car icon, and pick your favorite colors!')
    if (!f.matchedBolts) return inRoomHint(save, 'bolts', 'Match the colorful bolts to the same color sockets to tune the engine.')
    if (!f.foundTurbo) return inRoomHint(save, 'turbo', 'The turbo is ready in the Dyno Tunnel. Follow the glowing arrow!')
    if (!f.installedTurbo) return inRoomHint(save, 'engine', 'Tap the turbo charger, then tap the engine to install it.')
    if (!f.race2Done) return inRoomHint(save, 'ziggy', 'Ziggy is ready! Talk to Ziggy and race the Turbo Tunnel.')
  }

  if (save.chapter === 3) {
    if (!f.foundGear) return inRoomHint(save, 'gear', 'A golden gear is loose on the Shark Bay paddock. Grab it!')
    if (!f.fixedGear) return inRoomHint(save, 'console', 'Take the golden gear to the Stunt Arena Overlook and fix the pit console.')
    if (!f.foundMap) return inRoomHint(save, 'map', 'A secret shortcut map is sitting on the Shark Bay deck. Find it!')
    if (!f.race3Done) return inRoomHint(save, 'console', 'Go to the Stunt Arena Overlook, tap the pit console, and race!')
  }

  if (save.chapter === 4) {
    if (!f.assembledCup) return inRoomHint(save, 'pieces', 'Snap the three trophy pieces together in the Hall of Champions!')
    if (!f.race4Done) return inRoomHint(save, 'viper', 'Step through the glowing archway, talk to Viper, and race for the championship!')
    return inRoomHint(save, 'trophyStand', `${name}, you are the Champion Racer! Enjoy the fireworks!`)
  }

  return { hotspotId: 'sparky', line: `You can do it, ${name}! Look around and tap the sparkly spots.` }
}
