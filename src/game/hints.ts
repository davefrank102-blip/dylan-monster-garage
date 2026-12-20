import type { GameSave } from '../types'

export interface Hint {
  hotspotId: string
  line: string
}

export function nextHint(save: GameSave): Hint {
  const f = save.flags
  const name = save.racer.name

  if (save.chapter === 1) {
    if (!f.metSparky) return { hotspotId: 'sparky', line: `Hi ${name}! Tap Chief Sparky and then the speech bubble to say hello.` }
    if (!f.metBolt) return { hotspotId: 'bolt', line: 'Bolt looks worried. Talk to the friendly Pit-Bot!' }
    if (!f.foundWrench) return { hotspotId: 'wrench', line: 'Look on the workbench. Bolt\'s shiny wrench is waiting for you!' }
    if (!f.returnedWrench) return { hotspotId: 'bolt', line: 'Tap the wrench in your bag, then tap Bolt to give it back.' }
    if (!f.foundHorn && !f.foundWindup) return { hotspotId: 'horn', line: 'The sleepy robo-dino loves a honk. Grab the horn from the red toolbox, or find the wind-up key by its tail.' }
    if (!f.wokeDino) return { hotspotId: 'dino', line: 'Use the horn or the wind-up key on the sleepy robo-dino!' }
    if (!f.gotTrackKey) return { hotspotId: 'gate', line: 'The gate is awake! Grab the glowing track key.' }
    if (!f.race1Done) return { hotspotId: 'gate', line: 'Use the track key on the gate and let\'s race the Rookie Loop!' }
  }

  if (save.chapter === 2) {
    if (!f.openedCustomizer) return { hotspotId: 'lift', line: 'Tap your supercar on the lift, or the car icon, and pick your favorite colors!' }
    if (!f.matchedBolts) return { hotspotId: 'bolts', line: 'Match the colorful bolts to the same color sockets to tune the engine.' }
    if (!f.foundTurbo) return { hotspotId: 'turbo', line: 'The monster truck borrowed the turbo. Look behind those giant tires!' }
    if (!f.installedTurbo) return { hotspotId: 'engine', line: 'Tap the turbo charger, then tap the engine to install it.' }
    if (!f.race2Done) return { hotspotId: 'ziggy', line: 'Ziggy is ready! Talk to Ziggy and race the Turbo Tunnel.' }
  }

  if (save.chapter === 3) {
    if (!f.foundGear) return { hotspotId: 'gear', line: 'A golden gear is loose on the pit console. Grab it!' }
    if (!f.fixedGear) return { hotspotId: 'console', line: 'Put the golden gear back in the pit console so the T-Rex can smile again.' }
    if (!f.foundMap) return { hotspotId: 'map', line: 'A secret shortcut map is tucked by the railing. Find it!' }
    if (!f.race3Done) return { hotspotId: 'sparkyArena', line: 'Talk to Chief Sparky and race the Monster Stunt Arena!' }
  }

  if (save.chapter === 4) {
    if (!f.assembledCup) return { hotspotId: 'pieces', line: 'Snap the three trophy pieces together to make the Championship Cup!' }
    if (!f.race4Done) return { hotspotId: 'viper', line: 'Viper Vance is waiting. Talk to him and race for the championship!' }
    return { hotspotId: 'trophyStand', line: `${name}, you are the Champion Racer! Enjoy the fireworks!` }
  }

  return { hotspotId: 'sparky', line: `You can do it, ${name}! Look around and tap the sparkly spots.` }
}
