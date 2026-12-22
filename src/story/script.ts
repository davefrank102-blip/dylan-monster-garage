import type { Act } from '../stage/animate'
import type { RigId } from '../stage/rigs'
import type { ClueId, GameId, GameSave, ItemId, RoomId, SpeakerId, TrackId } from '../types'

export type Step =
  | ['say', SpeakerId, string, Act?] | ['walk', RigId, number, number] | ['put', RigId, number, number, boolean?] | ['leave', RigId, number, number]
  | ['act', RigId, Act, number?] | ['look', RigId, number] | ['sfx', string] | ['wait', number] | ['give', ItemId] | ['take', ItemId] | ['set', string]
  | ['cam', number, number, number] | ['camoff'] | ['room', RoomId, number?, number?] | ['game', GameId] | ['race', TrackId] | ['custom'] | ['card', number]
  | ['burst', number, number, 'sparkle' | 'confetti' | 'smoke' | 'water' | 'hearts' | 'zzz' | 'sparks', number?] | ['clue', ClueId] | ['act!', 1 | 2 | 3 | 4 | 5] | ['refresh'] | ['music', string]
  | ['ask', { icon: string; say: string; then: Step[] }[]] | ['boing', number, number, number, number] | ['podium']

const say = (w: SpeakerId, t: string, a?: Act): Step => ['say', w, t, a]
const pick = <T,>(a: T[]): T => a[Math.floor(Math.random() * a.length)]
let gag = 0
/** Cycles so tapping something again always gives a new joke. */
const cycle = <T,>(a: T[]): T => a[gag++ % a.length]

/** Title cards between acts. The narrator reads them out. */
export const CARD: [string, string][] = [['', ''], ['Act One', 'The Missing Cup'], ['Act Two', 'The Turbo Trail'], ['Act Three', 'The Midnight Dino'], ['Act Four', 'Race Day']]

// ---------------------------------------------------------------- openings, one per act
export function opening(s: GameSave): Step[] {
  const f = s.flags
  if (s.act === 1 && !f.intro) return [
    ['put', 'hero', 101, 92, true], ['card', 1], ['walk', 'hero', 60, 91], say('hero', 'Wow! It\'s the Monster Garage!', 'cheer'),
    ['look', 'sparky', 60], say('sparky', 'There you are, {n}! I\'m Chief Sparky. Welcome, rookie!', 'wave'),
    say('sparky', 'Today is the big race. The winner gets the shiny gold Championship Cup!'),
    say('sparky', 'Want to see it? It\'s right here on my workbench. Ta-da!', 'point'), ['cam', 17, 56, 1.7], ['sfx', 'womp'], ['wait', 0.9],
    say('sparky', 'Uh oh. It was right here!', 'surprise'), ['camoff'], say('hero', 'The Cup is gone!', 'surprise'),
    say('sparky', 'No Cup, no race! We need somebody fast and brave to find it.', 'sad'), say('sparky', 'Somebody like you, {n}!', 'point'), say('hero', 'I can do it!', 'cheer'),
    say('sparky', 'First you need a race car. Yours is in the Paint Bay, but it\'s missing a wheel.'), say('sparky', 'Go see Bolt the robot in the Parts Locker. He has lots of wheels!'), ['set', 'intro'],
  ]
  if (s.act === 2 && !f.a2) return [
    ['card', 2], ['cam', 80, 74, 1.35], say('ziggy', 'Hey! You must be {n}. I\'m Ziggy! I\'m super fast.', 'wave'), ['camoff'],
    say('ziggy', 'Guess what? Something shiny went whoosh, right into the Turbo Tunnel!', 'surprise'), say('hero', 'Maybe it\'s another piece of the Cup!', 'surprise'),
    say('ziggy', 'I\'ll race you there! But the tunnel is really fast. You need a turbo.'), say('truck', 'Turbo? What turbo? I\'m not sitting on a turbo.'), ['boing', 78, 36, 300, 220], ['sfx', 'honk'], ['set', 'a2'],
  ]
  if (s.act === 3 && !f.a3) return [
    ['card', 3], ['put', 'hero', 60, 92], ['sfx', 'stomp'], ['boing', 60, 80, 600, 200], ['wait', 0.5], ['sfx', 'stomp'], say('hero', 'What was that?', 'surprise'),
    say('sparky', 'It came from Shark Bay! It\'s very late, but we still need one more piece.', 'think'), say('sparky', 'And Rex isn\'t in his bed. That\'s funny. Where is he?', 'think'), say('sparky', 'Go through the glowing gate, {n}. Be brave!', 'point'), ['set', 'a3'],
  ]
  if (s.act === 4 && !f.a4) return [
    ['card', 4], ['put', 'hero', 12, 92], ['walk', 'hero', 44, 91], say('sparky', 'Good morning, champ! You found every piece of the Cup!', 'cheer'), say('bolt', 'Beep beep! But it is still in pieces. Oops.', 'giggle'),
    say('sparky', 'Put it back together, {n}, and the big race can start!', 'point'), ['set', 'a4'],
  ]
  return []
}

// ---------------------------------------------------------------- goals: what Sparky says when you ask for help
export interface Goal { room: RoomId; id: string; say: string }
export function goal(s: GameSave): Goal {
  const f = s.flags, h = (i: ItemId) => s.inventory.includes(i), g = (room: RoomId, id: string, t: string): Goal => ({ room, id, say: t })
  if (s.act === 1) {
    if (!f.metBolt) return g('locker', 'bolt', 'Go meet Bolt the robot. He\'s in the Parts Locker!')
    if (!f.armFixed) return h('wrench') ? g('locker', 'bolt', 'You have the wrench! Take it to Bolt.') : g('garage', 'toolbox', 'Bolt needs his wrench. Look in the big red toolbox!')
    if (!f.wheelOn) return g('paint', 'car', 'You have a wheel! Put it on your car in the Paint Bay.')
    if (!f.carDone) return g('paint', 'car', 'Your car is on the lift. Tap it and make it yours!')
    if (!f.rexAwake) return h('windupKey') ? g('garage', 'rexAsleep', 'You have the key! Go wind up Rex.') : f.triedRex ? g('locker', 'windupKey', 'Rex needs his wind-up key. It\'s on the wall in the Parts Locker!') : g('garage', 'rexAsleep', 'Your car is ready! But who is sleeping in front of the gate?')
    return g('garage', 'gate', 'The gate is open! Tap it to race!')
  }
  if (s.act === 2) {
    if (!f.gotTurbo) {
      if (f.truckHappy) return g('paint', 'turboSit', 'Look! The turbo! Grab it!')
      if (!f.truckAsked) return g('paint', 'truck', 'That big truck looks grumpy. Tap him and say hi!')
      return h('paddle') ? g('paint', 'paints', 'You have the paint stick. Mix some new colors!') : g('locker', 'bolt', 'We need a paint stick. Ask Bolt in the Parts Locker!')
    }
    if (!f.gotGlasses) return g('dyno', 'fan', 'The turbo needs power. Something is stuck in the big fan!')
    if (!f.charged) return g('dyno', 'fan', 'The fan is spinning! Tap it to power up the turbo.')
    if (!f.turboIn) return g('paint', 'car', 'Put the turbo in your car!')
    return g('paint', 'ziggy', 'Your car is super fast now. Tell Ziggy you\'re ready to race!')
  }
  if (s.act === 3) {
    if (!f.viperTalk) return g('bay', 'viper', 'Go through the gate to Shark Bay. Somebody is there!')
    if (h('glasses')) return g('bay', 'viper', 'I bet those star glasses belong to Viper. Give them back!')
    if (!f.gotGear) return g('bay', 'shark', 'The shark has a gold gear in his mouth! Can you get it?')
    if (!f.gearsFixed) return g('arena', 'console', 'Take the gold gear up to the lookout and fix the big machine.')
    return g('arena', 'trexBig', 'Rex is sleepwalking! Tap the track and catch him!')
  }
  if (s.act === 4) {
    if (!f.cupFixed) return g('hall', 'table', 'Tap the broken Cup and put it back together!')
    if (!f.viperOk) return g('hall', 'viper', 'Viper looks sad. Go see what\'s wrong.')
    if (!f.pitDone) return g('hall', 'bolt', 'Practice with your pit crew! Tap Bolt.')
    return g('podium', 'viper', 'It\'s time! Go through the arch for the big race!')
  }
  return g('garage', 'gate', 'You\'re the champion! Tap the gate to race again.')
}

// ---------------------------------------------------------------- what happens when you tap something
export function tap(s: GameSave, id: string): Step[] {
  const f = s.flags, h = (i: ItemId) => s.inventory.includes(i), A = s.act
  switch (id) {
    // ------------------------------------------------ garage
    case 'sparky':
      if (A === 5) return [say('sparky', pick(['Champion {n}! You make this garage proud.', 'You found the Cup, you made new friends, and you won the race. Not bad for a rookie!']), 'cheer')]
      return [say('sparky', goal(s).say, 'point')]
    case 'toolbox':
      if (A === 1 && f.metBolt && !f.gotWrench) return [say('hero', 'The big red toolbox! Let\'s dig!'), ['game', 'rummage'], ['give', 'wrench'], ['set', 'gotWrench'], say('hero', 'I found the wrench!', 'cheer')]
      return [['sfx', 'clank'], say('hero', cycle(['So many drawers! This one has a sandwich in it. Yuck!', 'Clank! Somebody left a rubber duck in here.', 'It\'s full of tools. And one stinky sock!']), 'giggle')]
    case 'bench': return [['sfx', 'clank'], say(A === 1 ? 'hero' : 'sparky', A === 1 ? 'The Cup was right here. Now there\'s only gold glitter.' : 'Careful! That\'s my favorite wrench. And that\'s my other favorite wrench.', 'think')]
    case 'rexAsleep':
      if (h('windupKey')) return [say('hero', 'Good morning, Rex! Let\'s wind you up.'), ['game', 'windup'], ['take', 'windupKey'], ['set', 'rexAwake'], ['refresh'], ['put', 'rex', 73, 82], ['act', 'rex', 'yawn', 2.6], ['sfx', 'yawn'], ['wait', 2.4], say('rex', 'Rrrraaawr!', 'cheer'), say('sparky', 'He says good morning! Hey, why are you so sleepy, Rex? And why are you covered in glitter?', 'think'), ['burst', 72, 62, 'sparkle', 26], say('rex', 'Rrr?', 'surprise'), ['sfx', 'power'], say('sparky', 'The gate is open! Time to earn your racing badge, {n}!', 'cheer')]
      return [['sfx', 'snore'], ['burst', 62, 52, 'zzz', 6], ['set', 'triedRex'], say('hero', 'Rex! Wake up, Rex!'), ['sfx', 'snore'], ['burst', 62, 52, 'zzz', 6], say('sparky', cycle(['He\'s a wind-up dinosaur. He needs his key!', 'That dino could sleep through a fireworks show. Find his key!']), 'giggle')]
    case 'rex': return [['sfx', 'roar'], say('rex', 'Rrrawr!', pick<Act>(['cheer', 'giggle', 'dance'])), say('hero', cycle(['Good boy, Rex!', 'He wants a belly rub!', 'Rex, your breath smells like bolts!']), 'giggle')]
    case 'gate':
      if (A === 1 && !f.rexAwake) return tap(s, 'rexAsleep')
      if (A === 1) return f.carDone ? [say('sparky', 'Follow the track and grab the stars! Bolt will race with you. Have fun!', 'wave'), ['race', 'rookie'], ...after(s, 'rookie')] : [say('sparky', 'You need your car first, {n}! It\'s in the Paint Bay.')]
      if (A === 2) return [say('hero', 'The Turbo Tunnel is through there. I need a turbo first!', 'think')]
      if (A === 3) return [['sfx', 'power'], ['room', 'bay', 10, 90]]
      if (A === 5) return [['ask', [
        { icon: '1', say: 'Rookie Loop!', then: [['race', 'rookie'], say('sparky', 'Great driving!', 'cheer')] }, { icon: '2', say: 'Turbo Tunnel!', then: [['race', 'turbo'], say('sparky', 'So fast!', 'cheer')] },
        { icon: '3', say: 'Dino chase!', then: [['race', 'stunt'], say('sparky', 'You caught him again!', 'cheer')] }, { icon: '4', say: 'Championship race!', then: [['race', 'championship'], say('sparky', 'What a race!', 'cheer')] }]]]
      return [say('hero', 'Shark Bay is through there.')]
    case 'ramps': return [['sfx', 'zoom'], say('hero', cycle(['Look at those loops! I want to go upside down!', 'The track goes all the way around the garage!']))]
    // ------------------------------------------------ locker
    case 'bolt':
      if (A === 1) {
        if (!f.metBolt) return [say('bolt', 'Beep boop! Hello! I am Bolt. I would shake your hand, but...', 'wave'), ['sfx', 'womp'], say('bolt', 'My arm is all wobbly! I can\'t reach the wheels.', 'sad'), say('bolt', 'I need my wrench. I left it in the big red toolbox!'), say('hero', 'I\'ll find it, Bolt!', 'cheer'), ['set', 'metBolt']]
        if (h('wrench')) return [say('hero', 'Here\'s your wrench!', 'grab'), ['take', 'wrench'], ['sfx', 'ratchet'], ['burst', 27, 66, 'sparks', 26], ['wait', 1.1], ['set', 'armFixed'], ['refresh'], say('bolt', 'Beep! My arm works! Look at it go!', 'cheer'), say('bolt', 'One race wheel, coming right down!', 'grab'), ['sfx', 'boing'], ['give', 'wheel'], say('bolt', 'Oh! And there\'s the wind-up key for Rex. He is so sleepy lately. He used to get up early!', 'think')]
        if (!f.armFixed) return [say('bolt', cycle(['Wobble wobble! My wrench is in the red toolbox.', 'Why did the robot sleep at the garage? He was wiped out! Beep!']), 'giggle')]
      }
      if (A === 2 && f.truckAsked && !f.gotPaddle) return [say('hero', 'Bolt, do you have a paint stick?'), say('bolt', 'I do! But look. Somebody took a bite out of it!', 'surprise'), ['give', 'paddle'], ['set', 'gotPaddle'], ['clue', 'bite'], say('hero', 'Those are big teeth marks! That\'s a clue!', 'think'), say('bolt', 'It was not me. I do not have teeth. Beep.', 'giggle')]
      if (A === 4) {
        if (!f.cupFixed) return [say('bolt', 'Beep! Fix the Cup first. You can do it!')]
        if (!f.viperOk) return [say('bolt', 'Viper looks sad. My heart light is blinking. Go talk to him!', 'sad')]
        if (!f.pitDone) return [say('bolt', 'Pit crew practice! Watch what we do, then you do it too!', 'cheer'), ['game', 'pit'], ['set', 'pitDone'], ['refresh'], say('bolt', 'Beep boop! Fastest pit crew ever!', 'dance'), say('sparky', 'The arch is open, {n}. It\'s time for the Championship!', 'point')]
      }
      return [say('bolt', cycle(['Knock knock. Who\'s there? Honk. Honk who? Honk honk, coming through!', 'What do you call a sleepy race car? A snore-mobile! Beep beep!', 'I dance when nobody is looking. Oh! You are looking!', 'Why did the car take a nap? It was tired! Get it? Tire! Beep!']), pick<Act>(['giggle', 'dance']))]
    case 'windupKey': return [['act', 'hero', 'grab', 0.7], ['wait', 0.4], ['give', 'windupKey'], ['set', 'gotKey'], ['refresh'], say('hero', 'The wind-up key! This will wake up Rex!', 'cheer')]
    case 'tires':
      if (f.race3 && !f.nest) return tap(s, 'nestCup')
      if (A === 2 && !f.seenGlitter) return [['sfx', 'boing'], ['burst', 9, 52, 'sparkle', 18], ['set', 'seenGlitter'], say('hero', 'More gold glitter! It goes behind the tires. Hmm!', 'think')]
      return [['sfx', 'boing'], say('hero', cycle(['Boing! Bouncy tires!', 'These tires are bigger than me!']), 'giggle')]
    case 'wheels': return [['sfx', 'clank'], say('hero', 'Shiny! I can see my face. Hi, me!', 'wave')]
    case 'tools': return !f.gotKey && f.armFixed ? tap(s, 'windupKey') : [['sfx', 'clank'], say('hero', cycle(['Fifty wrenches! Who needs fifty wrenches?', 'Ding, dong, clank! It sounds like music.']))]
    case 'turbos': return [['sfx', 'turbo'], say('hero', 'Those turbos are all empty.')]
    case 'cans': return [['sfx', 'clank'], say('hero', 'This can says... pickles? That can\'t be right.', 'giggle')]
    // ------------------------------------------------ paint bay
    case 'lift': return tap(s, 'car')
    case 'car':
      if (A === 1) {
        if (!f.wheelOn) return h('wheel') ? [say('hero', 'Let\'s put this wheel on!'), ['game', 'wheel'], ['take', 'wheel'], ['set', 'wheelOn'], ['refresh'], ['sfx', 'cheer'], say('hero', 'My very own race car!', 'cheer'), say('narrator', 'Now make it yours! Pick your colors.'), ['custom'], ['set', 'carDone'], ['refresh'], ['burst', 50, 62, 'confetti', 40], say('hero', 'That is the coolest car ever!', 'dance')] : [say('hero', 'My car! But it only has three wheels. Wobble wobble!', 'think'), ...(f.metBolt ? [] : [say('hero', 'Bolt has wheels in the Parts Locker.')] as Step[])]
      }
      if (A === 2 && f.charged && !f.turboIn) return [say('hero', 'In goes the turbo!', 'grab'), ['take', 'turbo'], ['sfx', 'ratchet'], ['burst', 50, 58, 'sparks', 30], ['wait', 0.8], ['set', 'turboIn'], ['sfx', 'turbo'], ['boing', 50, 62, 230, 90], say('hero', 'Vroom! It\'s so fast now!', 'cheer'), say('ziggy', 'Whoa! Now that\'s a race car. Tap me when you\'re ready!', 'cheer')]
      return [say('hero', 'Time for a new look!'), ['custom'], ['refresh'], ['burst', 50, 62, 'confetti', 26]]
    case 'truck':
      if (A === 2 && !f.truckHappy) {
        if (h('paddle')) return tap(s, 'paints')
        return [['sfx', 'honk'], say('truck', 'Hmph. I\'m Big Tiny. And I\'m sad.'), say('hero', 'Why are you sad, Big Tiny?'), say('truck', 'My paint is old. I want orange, and green, and more purple! But we only have red, yellow and blue.'), say('hero', 'We can mix new colors! We just need a paint stick.', 'think'), ['set', 'truckAsked']]
      }
      return [['sfx', 'honk'], say('truck', A === 1 ? cycle(['Hmph. I\'m Big Tiny. I like naps and mud.', 'Vroom. Vroom. That\'s how I snore.']) : cycle(['Don\'t I look handsome?', 'Honk honk! I love my new paint!', 'I\'m the biggest Tiny in the world.']))]
    case 'paints':
      if (A === 2 && h('paddle')) return [say('hero', 'Red, yellow and blue. Let\'s mix!'), ['game', 'mix'], ['take', 'paddle'], ['set', 'truckHappy'], ['refresh'], ['burst', 76, 30, 'confetti', 50], ['sfx', 'honk'], say('truck', 'Orange! Green! Purple! I\'m beautiful!'), ['boing', 78, 36, 300, 220], say('truck', 'Okay, okay. I was sitting on the turbo. You can have it.'), say('hero', 'Thank you, Big Tiny!', 'cheer')]
      return [['sfx', 'clank'], say('hero', A === 2 && f.truckAsked ? 'I need a paint stick to mix these. Maybe Bolt has one!' : 'Red paint, blue paint and yellow paint!')]
    case 'turboShelf': return [['sfx', 'turbo'], say('hero', 'These ones glow, but they\'re stuck to the shelf!')]
    case 'turboSit': return [['act', 'hero', 'grab', 0.7], ['wait', 0.4], ['give', 'turbo'], ['set', 'gotTurbo'], ['refresh'], say('hero', 'I got the turbo! But it\'s all out of power.', 'think'), say('ziggy', 'The Wind Tunnel can power it up. It\'s through that door!', 'point')]
    case 'ziggy':
      if (A === 2 && f.turboIn) return [say('hero', 'I\'m ready, Ziggy!', 'cheer'), say('ziggy', 'Let\'s go! Last one to the shiny thing is a rusty bolt!', 'cheer'), ['race', 'turbo'], ...after(s, 'turbo')]
      if (A === 4) return [say('ziggy', cycle(['You\'re going to win, {n}! I just know it.', 'After this, let\'s all get pancakes!']), 'cheer')]
      if (A === 5) return [say('ziggy', 'Good race, champ! Again, again!', 'dance')]
      return [say('ziggy', cycle(['Zoom, zoom! I even brush my teeth fast.', 'I can count to ten in one second. Onetwothreefourten!', 'You need that turbo, {n}. Go, go, go!']), pick<Act>(['giggle', 'cheer']))]
    // ------------------------------------------------ wind tunnel
    case 'fan': case 'fanGlasses':
      if (!f.gotGlasses) return [say('hero', 'Something is stuck in the fan. I\'ll pull it out!'), ['act', 'hero', 'grab', 0.7], ['sfx', 'boing'], ['wait', 0.5], ['give', 'glasses'], ['set', 'gotGlasses'], ['refresh'], ['sfx', 'power'], ['burst', 50, 34, 'sparks', 40], say('hero', 'Star glasses! Who do these belong to?', 'surprise'), say('hero', 'I\'ll keep them safe. And look, the fan works!', 'cheer')]
      if (A === 2 && f.gotTurbo && !f.charged) return [say('hero', 'Let\'s power up this turbo!'), ['game', 'rev'], ['set', 'charged'], ['refresh'], ['sfx', 'turbo'], ['burst', 50, 40, 'sparks', 50], say('hero', 'It\'s glowing! It\'s full of power!', 'cheer'), say('hero', 'Now I can put it in my car.')]
      return [['sfx', 'turbo'], say('hero', cycle(['Whoa! It\'s blowing my hair!', 'My scarf is flying!', 'Hellooooo! It makes my voice all wobbly!']), 'giggle')]
    case 'dials': case 'dials2': return [['sfx', 'beep'], say('hero', cycle(['Beep, boop, bop. I\'m a scientist!', 'This one says... super duper fast!']), 'think')]
    case 'pad': return [['sfx', 'boing'], say('hero', 'A bouncy spot!', 'cheer')]
    // ------------------------------------------------ shark bay
    case 'viper':
      if (A === 3) {
        if (!f.viperTalk) return [
          say('viper', 'Aah! Who\'s there? Oh. It\'s the rookie.', 'surprise'), ['cam', 62, 66, 1.45], say('hero', 'What are you doing here? What\'s in that bag?', 'think'), say('viper', 'Nothing! It is NOT a teddy bear!', 'surprise'), ['sfx', 'squeak'],
          say('viper', 'Okay. It\'s a teddy bear. His name is Mister Snuggles. I can\'t sleep without him.', 'sad'), say('viper', 'Please don\'t tell anybody!'), say('hero', 'I won\'t tell. I like teddy bears too!', 'giggle'),
          say('viper', 'I didn\'t take the Cup, kid. Somebody took my stuff too! My lucky star glasses are gone.', 'sad'), ['set', 'viperTalk'], ['camoff'], ...((h('glasses') ? [say('hero', 'Star glasses? Wait a second!', 'surprise')] : []) as Step[]),
        ]
        if (h('glasses')) return [say('hero', 'Are these yours?', 'grab'), ['take', 'glasses'], ['burst', 72, 58, 'sparkle', 30], say('viper', 'My lucky glasses! You\'re all right, kid.', 'cheer'), say('viper', 'Here. This is my secret map. It has a shortcut!'), ['give', 'map'], ['set', 'gotMap'], say('viper', 'And listen. I saw something big stomp into the arena. It had shiny claws!', 'surprise'), say('hero', 'Shiny claws?', 'think')]
        return [say('viper', f.gearsFixed ? 'Hurry, kid! He\'s going to bump his head!' : 'The lookout is through the shark. But the big machine is broken. It needs a gold gear.', 'think')]
      }
      if (A === 4) {
        if (!f.cupFixed) return [say('viper', 'Hey, kid. Go ahead. Fix the Cup.', 'sad')]
        if (!f.viperOk) return [
          say('viper', 'I don\'t want to race today.', 'sad'), say('hero', 'What\'s wrong, Viper?'), say('viper', 'What if I lose? Everybody will laugh at me.', 'sad'), say('narrator', 'How can you help Viper feel better?'),
          ['ask', [
            { icon: 'teddy', say: 'Give him Mister Snuggles!', then: [say('hero', 'Mister Snuggles will ride with you!', 'grab'), ['burst', 85, 60, 'hearts', 24], say('viper', 'You brought him? I feel braver already.', 'cheer')] },
            { icon: 'thumb', say: 'You\'re my friend, win or lose!', then: [say('hero', 'We\'re your friends if you win and if you lose!', 'cheer'), ['burst', 85, 60, 'hearts', 24], say('viper', 'Really? Nobody ever told me that before.', 'surprise')] },
            { icon: 'duck', say: 'Tell him a silly joke!', then: [say('hero', 'What do you call a duck who loves race cars? A quack-ster driver!', 'giggle'), say('viper', 'Ha! That\'s terrible. Tell me another one!', 'giggle')] }]],
          say('viper', 'Okay, {n}. Let\'s have a real race. And may the best racer win!', 'cheer'), ['set', 'viperOk'], ['refresh'],
        ]
        if (s.room === 'podium') return [say('viper', 'Ready, champ?', 'cheer'), say('announcer', 'Ladies and gentlemen, robots and dinosaurs! It\'s the Monster Garage Championship!'), ['race', 'championship'], ...after(s, 'championship')]
        return [say('viper', 'See you out there, kid.', 'wave')]
      }
      return [say('viper', cycle(['Good race, champ. Mister Snuggles says hi.', 'Want to know my secret? I practice a lot. And I hug my bear.']), 'giggle')]
    case 'shark': case 'sharkGear':
      if (!f.gotGear && A === 3) return [say('hero', 'The shark is chewing on a gold gear!'), ['game', 'shark'], ['give', 'gear'], ['set', 'gotGear'], ['refresh'], ['sfx', 'splash'], say('hero', 'Got it! Thank you, Mister Shark.', 'cheer'), ['boing', 46, 30, 190, 110]]
      return [['sfx', 'chomp'], ['boing', 46, 30, 190, 110], say('hero', cycle(['Chomp chomp! He\'s a robot shark.', 'His breath smells like fish and batteries!']), 'giggle')]
    case 'tank': case 'tank2': return [['sfx', 'splash'], ['burst', id === 'tank' ? 87 : 10, 34, 'water', 30], say('hero', 'Splish, splash! That\'s shark juice!', 'giggle')]
    // ------------------------------------------------ lookout
    case 'console':
      if (A === 3 && !f.gearsFixed) return h('gear') ? [say('hero', 'The gold gear goes in here!'), ['game', 'gears'], ['take', 'gear'], ['set', 'gearsFixed'], ['refresh'], ['sfx', 'power'], ['burst', 32, 74, 'sparks', 50], ['wait', 0.6], ['cam', 72, 40, 1.7], ['sfx', 'stomp'], ['wait', 0.6], ['sfx', 'stomp'], ['sfx', 'snore'], say('hero', 'Look! Down on the track! It\'s Rex!'), say('hero', 'His eyes are closed. He\'s sleepwalking! And he has the last piece of the Cup!'), ['camoff'], say('sparky', 'So it was Rex all along! Quick, {n}! Catch him before he bumps his head!')] : [['sfx', 'clank'], say('hero', 'The big machine won\'t turn. A gear is missing!'), ...(f.viperTalk ? [say('hero', 'I saw a gold gear in the shark\'s mouth!')] : []) as Step[]]
      if (A === 3) return tap(s, 'trexBig')
      return [['sfx', 'ratchet'], say('hero', 'Click, clack, whirrr!')]
    case 'trexBig':
      if (A === 3 && f.gearsFixed) return [say('hero', 'Hold on, Rex! I\'m coming!'), ['race', 'stunt'], ...after(s, 'stunt')]
      return [['sfx', 'roar'], say('hero', cycle(['Rawr! That\'s Rex\'s big cousin!', 'What a big mouth! And what big teeth!']))]
    case 'sharkBig': return [['sfx', 'splash'], ['burst', 37, 38, 'water', 40], say('hero', 'The track goes right through the shark! So cool!')]
    case 'nestCup': return [['cam', 12, 60, 1.6], ['sfx', 'sparkle'], ['burst', 14, 58, 'sparkle', 30], say('hero', 'It\'s Rex\'s nest! Look at all the shiny things!', 'surprise'), ['set', 'nest'], ['refresh'], ['camoff']]
    // ------------------------------------------------ hall
    case 'table': case 'cupDone':
      if (!f.cupFixed) return [say('hero', 'Let\'s put the Cup back together!'), ['game', 'cup'], ['take', 'cup1'], ['take', 'cup2'], ['take', 'cup3'], ['give', 'cup'], ['set', 'cupFixed'], ['refresh'], ['sfx', 'fanfare'], ['burst', 41, 64, 'sparkle', 50], say('sparky', 'Good as new! You did it, {n}!', 'cheer'), say('rex', 'Rrrawr!', 'dance'), say('ziggy', 'Hey, where\'s Viper going? He looks sad.', 'think')]
      return [['sfx', 'sparkle'], say('hero', 'So shiny! I want to win it!')]
    case 'casesL': case 'casesR': return [['sfx', 'sparkle'], say('hero', cycle(['Look at all the trophies! This one is for best burp.', 'Tiny race cars! Vroom, vroom!', 'There\'s an empty shelf. Maybe it\'s for me!']))]
    case 'stand': return A === 5 ? [['podium']] : [say('hero', 'Someday I\'ll stand up there!', 'think')]
  }
  return [say('hero', 'Hmm. Nothing here.')]
}

/** Tapping something with an item you picked up. Right answers go through `tap`; wrong ones get a giggle, never a scolding. */
export function useItem(s: GameSave, item: ItemId, id: string): Step[] {
  const right: Record<ItemId, string[]> = { wrench: ['bolt'], wheel: ['car', 'lift'], windupKey: ['rexAsleep', 'gate'], paddle: ['paints', 'truck'], turbo: ['fan', 'car', 'lift'], glasses: ['viper'], map: [], gear: ['console', 'trexBig'], cup1: ['table'], cup2: ['table'], cup3: ['table'], cup: [] }
  if (right[item].includes(id)) return tap(s, id)
  const silly: Partial<Record<string, string>> = { bolt: 'Beep! That tickles!', rex: 'Rrr! Not a snack!', truck: 'Hey! That\'s not mine.', viper: 'No thanks, kid.', ziggy: 'Ha ha! What\'s that for?', sparky: 'Keep that safe, {n}. You\'ll need it!' }
  if (silly[id]) return [say(id as SpeakerId, silly[id]!, 'giggle')]
  return [['sfx', 'boing'], say('hero', cycle(['That doesn\'t go there. Silly me!', 'Nope! Let\'s try somewhere else.', 'Hmm. Not here!']), 'giggle')]
}

// ---------------------------------------------------------------- after each race
function after(_s: GameSave, t: TrackId): Step[] {
  if (t === 'rookie') return [
    ['room', 'garage', 62, 91], ['burst', 60, 60, 'confetti', 60], ['sfx', 'fanfare'], say('sparky', 'What a drive! Here\'s your racing badge. You\'re a real racer now!', 'cheer'), say('hero', 'Look what I found on the track!', 'cheer'), ['give', 'cup1'], ['sfx', 'sparkle'],
    say('sparky', 'That\'s the bottom of the Cup! It broke into pieces!', 'surprise'), ['clue', 'footprint'], say('hero', 'And there was a giant footprint. With three toes!', 'think'), say('sparky', 'Three toes? Hmm. Not me. I have ten.', 'think'), say('rex', 'Rrr.', 'think'),
    ['put', 'viper', 101, 94, true], ['walk', 'viper', 86, 94], say('viper', 'Ha! They let rookies in now? I\'m Viper Vance, the champ.', 'wave'), say('hero', 'What\'s in the bag?', 'think'), say('viper', 'Nothing! No bag! Bye!', 'surprise'), ['sfx', 'zoom'], ['leave', 'viper', 104, 94], say('sparky', 'Well, that was strange. Let\'s get you a faster car, {n}. Meet me in the Paint Bay!', 'think'),
    ['act!', 2], ['room', 'paint', 30, 92],
  ]
  if (t === 'turbo') return [
    ['room', 'paint', 56, 92], ['burst', 55, 60, 'confetti', 60], ['sfx', 'fanfare'], say('ziggy', 'You drive like a rocket! Good race!', 'cheer'), say('hero', 'And look! Another piece of the Cup!', 'cheer'), ['give', 'cup2'], ['clue', 'glitter'], say('hero', 'There was a trail of gold glitter too.', 'think'),
    say('ziggy', 'Big feet. Big teeth. Gold glitter. Who do you think took it?', 'think'), ['ask', [
      { icon: 'viper', say: 'Viper!', then: [say('ziggy', 'He does love shiny things. But does he have big teeth?', 'think')] }, { icon: 'bolt', say: 'Bolt!', then: [say('ziggy', 'Bolt? He doesn\'t even have feet!', 'giggle')] },
      { icon: 'rex', say: 'Rex!', then: [say('ziggy', 'Rex? But he\'s always asleep! Isn\'t he?', 'surprise')] }, { icon: 'sparky', say: 'Sparky!', then: [say('ziggy', 'The Chief? No way! He can\'t even find his own glasses. They\'re on his hat!', 'giggle')] }]],
    say('ziggy', 'It\'s getting dark. One more piece to go, {n}. I\'m heading to bed.', 'yawn'), ['act!', 3], ['room', 'garage', 60, 92],
  ]
  if (t === 'stunt') return [
    ['set', 'race3'], ['room', 'locker', 44, 90], ['put', 'rex', 70, 88], ['put', 'sparky', 86, 84, true], ['act', 'rex', 'yawn', 2.6], ['sfx', 'yawn'], ['wait', 2.4], say('rex', 'Rrr? Rawr?', 'surprise'), say('sparky', 'It\'s okay, Rex. You were sleepwalking!'), say('hero', 'Look over there! Something is glittering behind the tires.', 'point'),
    ['cam', 12, 60, 1.6], ['sfx', 'sparkle'], ['burst', 14, 58, 'sparkle', 40], say('hero', 'It\'s a nest! It\'s full of shiny things!'), ['set', 'nest'], ['refresh'], ['camoff'], say('rex', 'Rrr. Rrr rrr.', 'sad'), say('sparky', 'He says he never won anything. He just wanted something shiny of his very own.', 'sad'),
    say('hero', 'Oh, Rex. We\'re not mad at you.', 'sad'), ['walk', 'hero', 56, 89], ['burst', 62, 60, 'hearts', 26], say('hero', 'You\'re a good dino. You can be on our team!', 'cheer'), say('rex', 'Rawr!', 'dance'), ['give', 'cup3'], ['sfx', 'fanfare'], say('hero', 'The last piece! Now we have the whole Cup!', 'cheer'), say('sparky', 'Everybody get some sleep. Tomorrow is the big race!', 'yawn'),
    ['act!', 4], ['room', 'hall', 12, 92],
  ]
  return [
    ['set', 'race4'], ['act!', 5], ['room', 'podium', 50, 73], ['music', 'win'], ['burst', 50, 40, 'confetti', 90], ['sfx', 'fanfare'], say('announcer', 'The winner! The new champion of the Monster Garage! {full}!'), ['act', 'hero', 'cheer', 6], ['burst', 30, 30, 'confetti', 60], ['burst', 70, 30, 'confetti', 60],
    say('viper', 'You beat me fair and square. And you know what? That was fun!', 'cheer'), say('ziggy', '{n}! {n}! {n}!', 'dance'), say('hero', 'Wait! There\'s one more winner.', 'think'), ['walk', 'rex', 84, 95], say('hero', 'Rex, this is for you. A gold medal, for being a good friend!', 'grab'), ['burst', 84, 62, 'sparkle', 50], ['sfx', 'sparkle'],
    say('rex', 'Rrrrawr!', 'dance'), say('sparky', 'Something shiny of his very own!', 'cheer'), ['act', 'hero', 'dance', 9], ['act', 'sparky', 'dance', 9], ['act', 'viper', 'dance', 9], ['act', 'ziggy', 'dance', 9], ['act', 'rex', 'dance', 9], ['act', 'bolt', 'dance', 9], ['podium'],
  ]
}
