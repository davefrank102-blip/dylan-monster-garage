# Monster Garage Championship Cup — Project Brief & Conversation Record

- **Repository:** https://github.com/davefrank102-blip/dylan-monster-garage
- **Live Game (GitHub Pages):** https://davefrank102-blip.github.io/dylan-monster-garage/
- **Created:** December 20, 2026
- **Last Updated:** December 22, 2026
- **Stack:** Vite, React, TypeScript, Three.js (WebGL 3D customizer & racing), recorded voiceovers (made with the open Kokoro model, see `tools/voice`), Web Audio API (SFX), Vitest, GitHub Actions → GitHub Pages

---

## 1. Chronological User Requests & Feedback

### Initial Concept (Dec 20, 2026 — 11:33 AM ET)
- Build a web app game for 5-year-old son **Dylan Frank**.
- Combine a **1990s Sierra-style point-and-click adventure game** with **arcade racing** inspired by **Hot Wheels Let's Race** (Android-style chase racing).
- Story premise: a young racer (Dylan Frank) starts as a rookie at the Hot Wheels Monster Garage and works his way up to becoming a champion racer.
- **Art direction:** match higher-end 1990s adventure game styles (hand-painted SVGA illustrations).
- **Accessibility / Voiceovers:** every interaction and dialogue must have **spoken voiceovers**, because Dylan cannot fully read yet.
- Start by plotting out the design blueprint and generating concept art.

### Car Customization, Player Creator, Saves & Hosting (Dec 20, 2026 — 12:39–12:40 PM ET)
- The player should race in a **sleeker supercar style** (not a boxy or monster-truck body).
- Include **basic cosmetic car customization**: paint colors, flames, patterns, racing numbers, spoilers, wheels, etc.
- Make the **player customizable on first start**: pick your name and general physical appearance so anyone can play (with a quick Dylan Frank preset).
- Include **save capability** (4-slot browser `localStorage` save/load + auto-save + manual Save button).
- Host the game on **GitHub Pages**.

### First Release & Playtest Critique (Dec 20, 2026 — 1:01–1:26 PM ET)
- **1:01 PM ET:** Approved merging PR #1 and publishing the initial version to GitHub Pages.
- **1:26 PM ET (Playtest feedback):**
  - The painted room **background art looks great**.
  - The **foreground game assets are bad** and need a real upgrade pass.
  - The **racing is awful** and needs to be rebuilt.

### Assets & 3D Racing Overhaul (Dec 20, 2026 — 3:06 PM ET)
- Approved merging PR #2 (21 hand-painted transparent character/item/icon sprites, 3D rotating supercar showroom customizer, and full Three.js 3D Hot Wheels racing across all 4 tracks) and updating GitHub Pages.

### Phone Playtest Feedback: UI, Overlaps & More Rooms (Dec 20, 2026 — 6:05 PM ET)
- **Menus & UI:** "You overdid the menus and UI that was fine before" — dial back heavy borders/chrome and return to the cleaner, simpler UI style from PR #1.
- **Character placement:** character models look better, but they overlap with background artwork in some rooms — fix standing positions and props so nothing clashes with painted scenery.
- **More rooms & backgrounds:** add multiple rooms and multiple painted backgrounds for the player to experience throughout the story.

### Eight-Room & UI Refinement Release (Dec 22, 2026 — 11:22 AM ET)
- Approved merging PR #3 and deploying the updated 8-room adventure, cleaner UI, and overlap fixes to GitHub Pages.

### Full Redesign: "The Missing Cup" (Dec 22, 2026)
- "It's too basic. The background art is good, but the gameplay is bad and the animated characters need a massive update."
- "Feel free to redesign it all, including the story structure. It should be as well paced as a 90s adventure game."
- Sections 2 and 3 below describe the redesign. The earlier design is in the git history.

---

## 2. Game Design & Story Structure

### Design rules
- **One tap does the obvious thing.** No verb icons to pick first.
- **Everything is spoken**, in lines a five-year-old can follow. Pictures carry every choice.
- **Nobody gets stuck.** Sparky's face button says the next step and lights the way; after a quiet spell he offers.
- **Nobody loses.** Mini-games cannot be failed. Easy races can always be won. A pause-menu switch turns on challenge races.
- **The mystery plays fair.** Three clues (a three-toed footprint, a bite mark, gold glitter) point to the answer before the reveal.

### Cast
- **The player's racer** (Dylan Frank by default): painted, animated, fully customizable.
- **Chief Sparky**: warm mentor, and the hint button.
- **Bolt**: joke-telling robot. **Ziggy**: friendly speedster. **Big Tiny**: the grumpy monster truck.
- **Viper Vance**: flashy champion and red herring. His secret is a teddy bear called Mister Snuggles.
- **Rex**: the sleepy robo-dino who sleepwalks, collects shiny things, and never won anything of his own.

### The four acts
1. **The Missing Cup.** The Cup vanishes on race day. Find Bolt's wrench, fit a wheel, design the car, wind up Rex, then race the **Rookie Loop**.
2. **The Turbo Trail.** Mix paint for Big Tiny, free the wind tunnel, charge the turbo, then race Ziggy through the **Turbo Tunnel**.
3. **The Midnight Dino.** At night, clear Viper's name, trade with the shark, fix the big machine, and discover Rex sleepwalking with the last piece. **Chase and wake him.**
4. **Race Day.** Mend the Cup, cheer Viper up, drill the pit crew, and win **The Championship**. Rex gets a medal of his own.

After the ending, every room and race stays open.

### Mini-games
Toolbox dig, wheel fitting, winding Rex, color mixing, turbo charging, shark timing, gear fitting, Cup jigsaw, pit-crew memory.

---

## 3. Art & Asset Inventory (`public/art/`)

- **Painted backgrounds**: the original nine, plus `bg-garage-open.webp` (the garage with Rex up and about). The game animates them live: the turbine spins, flags sway, machines breathe, night falls.
- **Rigs (`rigs/`)**: each character cut into moving parts, with recolor masks for the player's racer. Built by `tools/art`.
- **Items (`items/`, `sprites/`)**: inventory, props and mini-game pieces.
- **Portraits**: used in dialogue and on trackside posters.
- **Voices**: every line is a recording in `public/voice`, with its own voice for each character. The mouths follow the sound. After changing dialogue, run the two scripts in `tools/voice` (a test fails if a line has no recording). The browser's built-in speech is only a fallback.
- **Music and effects**: synthesized in code, so there are no music files.

---

## 4. Pull Request & Deployment History

| PR | Summary | Status |
|---|---|---|
| [PR #1](https://github.com/davefrank102-blip/dylan-monster-garage/pull/1) | Initial Vite + React + TypeScript game: 4 chapters, painted backgrounds & portraits, racer creator, 4-slot saves, voiceovers, car customizer, GitHub Pages workflow. | Merged Dec 20, 2026 |
| [PR #2](https://github.com/davefrank102-blip/dylan-monster-garage/pull/2) | Replaced SVG/emoji foreground assets with 21 hand-painted transparent sprites; rebuilt customizer and all 4 tracks in bright 3D WebGL (Three.js); polish pass on lighting, icons, and JUMP button. | Merged Dec 20, 2026 |
| [PR #3](https://github.com/davefrank102-blip/dylan-monster-garage/pull/3) | Restored simpler PR #1 menu/HUD/verb-bar UI; eliminated all character/prop overlaps with backgrounds; expanded story to 8 connected painted rooms across the 4 chapters. | Merged Dec 22, 2026 |
