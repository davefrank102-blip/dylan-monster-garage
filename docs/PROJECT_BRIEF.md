# Monster Garage Championship Cup — Project Brief & Conversation Record

- **Repository:** https://github.com/davefrank102-blip/dylan-monster-garage
- **Live Game (GitHub Pages):** https://davefrank102-blip.github.io/dylan-monster-garage/
- **Created:** December 20, 2026
- **Last Updated:** December 22, 2026
- **Stack:** Vite, React, TypeScript, Three.js (WebGL 3D customizer & racing), Web Speech API (voiceovers), Web Audio API (SFX), Vitest, GitHub Actions → GitHub Pages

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

---

## 2. Game Design & Story Structure

### Cast
- **Custom Player Racer (default preset: Dylan Frank)** — customizable name, skin tone, hair, jacket, and racing helmet/appearance.
- **Chief "Sparky" Sparks** — warm Chief Mechanic mentor with a bushy white mustache and cap; gives spoken hints if the player gets stuck.
- **Bolt** — goofy, clanking Pit-Bot helper.
- **Ziggy** — friendly rival racer.
- **Viper Vance** — flashy reigning champion in a gold car.

### Chapters & 8 Connected Rooms (2 per Chapter)
Every chapter connects two distinct painted rooms via glowing doorway arrows and spoken room-entry announcements:
1. **Chapter 1 — Rookie Day:** `Garage Floor` ↔ `Parts & Tool Locker`
   - Meet Sparky and Bolt, find the wrench and wind-up key, wake the sleepy robo-dino gate, and run the **Rookie Loop** race.
2. **Chapter 2 — Paint & Turbo Bay:** `Paint & Turbo Bay` ↔ `Turbo Dyno & Wind Tunnel`
   - Customize the sleek 3D supercar in the Paint Bay, collect and test the turbo part in the Dyno Tunnel, and race Ziggy on the **Turbo Tunnel** track.
3. **Chapter 3 — Dino & Shark Stunt Arena:** `Shark Bay Paddock` ↔ `Stunt Arena Overlook`
   - Explore the open Shark Bay deck with Sparky and Viper, grab the Golden Gear and Shortcut Map, head up to the sprite-free Stunt Arena Overlook, and race the **Monster Stunt Arena**.
4. **Chapter 4 — Monster Garage Championship:** `Hall of Champions` ↔ `Championship Podium`
   - Explore the Hall of Champions trophy gallery, step through the center archway to the Championship Podium, race Viper Vance in the **Championship Finale**, and celebrate on the fireworks podium.

### Core Mechanics
- **Zero-Reading Adventure UI:** Icon-only verb bar (Look, Talk, Grab, Use/Fix, Repeat, Mute, Save) + visual inventory slots + gentle Sparky hints after idle time.
- **Full Voiceover ("Talkie") System:** Web Speech API voices every room intro, hotspot, dialogue line, and race announcer callout, paired with Web Audio SFX and a Repeat button.
- **3D Supercar Customizer:** Three.js rotating turntable showroom with live paint color, pattern/flames, racing number, spoiler, and wheel options.
- **3D Hot Wheels Racing (Three.js):** Bright neon-orange extruded 3D tracks, 360° loops, boost pads, stunt jump ramps, rival 3D supercars, animated hazards, auto-accelerate by default, desktop keyboard + mobile touch controls, and a "Never-Fail Fun" / Challenge toggle.
- **Save System:** 4-slot `localStorage` save/load with auto-save and backward compatibility for older room IDs.

---

## 3. Art & Asset Inventory (`public/art/`)

- **9 Painted 1990s Sierra SVGA Backgrounds (1280×720 WebP):**
  - `bg-title.webp`
  - `bg-garage-floor.webp`, `bg-parts-locker.webp`
  - `bg-paint-turbo-bay.webp`, `bg-dyno-test-tunnel.webp`
  - `bg-shark-bay-dock.webp`, `bg-stunt-arena.webp`
  - `bg-champions-hall.webp`, `bg-championship-podium.webp`
- **5 Painted Character Portraits (`public/art/portrait-*.webp`):** Dylan, Sparky, Bolt, Ziggy, Viper.
- **21 Transparent-Cutout Painted Sprites (`public/art/sprites/`):** 7 medallion verb/UI icons, 9 interactive props/items, and 5 full-body character sprites (Sparky, Bolt, Ziggy, Viper, Robo-Dino).

---

## 4. Pull Request & Deployment History

| PR | Summary | Status |
|---|---|---|
| [PR #1](https://github.com/davefrank102-blip/dylan-monster-garage/pull/1) | Initial Vite + React + TypeScript game: 4 chapters, painted backgrounds & portraits, racer creator, 4-slot saves, voiceovers, car customizer, GitHub Pages workflow. | Merged Dec 20, 2026 |
| [PR #2](https://github.com/davefrank102-blip/dylan-monster-garage/pull/2) | Replaced SVG/emoji foreground assets with 21 hand-painted transparent sprites; rebuilt customizer and all 4 tracks in bright 3D WebGL (Three.js); polish pass on lighting, icons, and JUMP button. | Merged Dec 20, 2026 |
| [PR #3](https://github.com/davefrank102-blip/dylan-monster-garage/pull/3) | Restored simpler PR #1 menu/HUD/verb-bar UI; eliminated all character/prop overlaps with backgrounds; expanded story to 8 connected painted rooms across the 4 chapters. | Merged Dec 22, 2026 |
