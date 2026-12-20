# Monster Garage Championship Cup

A family web game for a 5-year-old (and anyone racing along): a 1990s Sierra-style point-and-click adventure plus arcade supercar racing.

Play it at [https://davefrank102-blip.github.io/dylan-monster-garage/](https://davefrank102-blip.github.io/dylan-monster-garage/).

## Play

1. Pick a save slot and create a racer. The **Dylan Frank** preset is one tap; anyone can type their own name.
2. Explore eight painted rooms (two per chapter) with the picture icon bar: Look, Talk, Grab, Use, Repeat, Customizer, Save. Tap the glowing arrows to walk between rooms.
3. Solve the chapter puzzles, customize the sleek supercar, and race four glowing-loop tracks.
4. Progress auto-saves in the browser. The floppy disk saves immediately and says “Game saved!”

Never-Fail Fun is on by default. Challenge mode is optional.

## Develop

```bash
npm install
npm test
npm run dev
npm run build
```

The production build uses `base: '/dylan-monster-garage/'` for GitHub Pages. Pushes to `main` deploy `dist/` with the Pages workflow.

## Art

Hand-painted SVGA room backgrounds and talkie portraits live in `public/art/`, including the Parts Locker, Dyno Tunnel, Shark Bay Paddock, and Hall of Champions.
Hand-painted verb icons, inventory props, and full-body character sprites live in `public/art/sprites/`.
The supercar customizer and championship races use a Three.js WebGL engine.
