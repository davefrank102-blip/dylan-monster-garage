# Monster Garage: The Missing Cup

A family web game for a five-year-old (and anyone racing along): a 1990s-style point-and-click mystery with arcade racing. Everything is spoken aloud, so no reading is needed.

Play it at [https://davefrank102-blip.github.io/dylan-monster-garage/](https://davefrank102-blip.github.io/dylan-monster-garage/).

## Play

1. Make a racer. **Dylan Frank** is one tap; anyone can choose their own name, hair, skin, race suit and helmet.
2. Tap to walk. Tap a friend to talk, tap a thing to use it, tap a gold arrow to change rooms.
3. Stuck? Tap Chief Sparky's face. He says what to do next and lights the way.
4. Solve the mystery in four acts, play nine hands-on mini-games, and drive four races.

In a race, hold the left or right side of the screen to steer. The big button is turbo on the ground and a trick in the air. On a keyboard: arrow keys and space.

The game saves by itself. The pause button has sound, the car shop, the racer editor, and a switch between easy and challenge races.

## Develop

```bash
npm install
npm test
npm run dev
npm run build
```

Pushes to `main` deploy to GitHub Pages. Pull requests run the tests and a build without deploying.

## Where things live

| Folder | What it does |
|---|---|
| `src/story` | The script (`script.ts`), the rooms (`rooms.ts`) and the runner that plays them (`game.ts`) |
| `src/stage` | The living paintings: animated backgrounds, rigged characters, camera, particles, night light |
| `src/minigames` | The nine mini-games |
| `src/race` | Track paths and race rules (plain code, fully tested), plus the 3D world and view |
| `src/three` | The race car, its paint jobs and the car shop |
| `src/audio` | Synthesized music and effects, and the player for the recorded voices |
| `public/voice`, `tools/voice` | A recording of every line in the game, and the tools that make them ([how to change one](tools/voice/README.md)) |
| `src/save` | Four save slots, including saves from the first version |
| `tools/art` | Python scripts that cut the paintings into moving parts (needs OpenCV and Playwright) |
