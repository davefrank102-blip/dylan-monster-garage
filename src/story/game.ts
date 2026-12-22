import { Stage } from '../stage/stage'
import type { RigId } from '../stage/rigs'
import { H, W } from '../stage/stage'
import type { ClueId, GameId, GameSave, ItemId, RoomId, SpeakerId, TrackId } from '../types'
import { ROOMS, ITEM_NAME, X, Y, castIn, isNight, propsIn, routeTo, spotsIn, type Spot } from './rooms'
import { CARD, goal, opening, tap, useItem, type Step } from './script'
import { callRacer, clipFor, hush, preload, speak, withName } from '../audio/speech'
import { playMusic, playSfx } from '../audio/audio'
import { saveSlot } from '../save/storage'
import { carSprite } from '../three/carSprite'

export interface Ui {
  line: { who: SpeakerId; text: string } | null; ask: { icon: string; say: string }[] | null; game: GameId | null; race: TrackId | null
  custom: boolean; card: number | null; podium: boolean; busy: boolean; picked: ItemId | null; gain: ItemId | null; clue: ClueId | null; save: GameSave
}
const RIG_OF: Partial<Record<SpeakerId, RigId>> = { hero: 'hero', sparky: 'sparky', bolt: 'bolt', ziggy: 'ziggy', viper: 'viper', rex: 'rex' }

/** Runs the adventure: walks the hero, plays script steps one at a time, and tells React what to show. */
export class Game {
  ui: Ui; stage: Stage; private subs = new Set<() => void>(); private pending: ((v?: unknown) => void) | null = null; private idle = 0; private nagged = 0; private alive = true; private last: { who: SpeakerId; text: string } | null = null; private seq = 0
  constructor(canvas: HTMLCanvasElement, save: GameSave) {
    this.stage = new Stage(canvas); this.ui = { line: null, ask: null, game: null, race: null, custom: false, card: null, podium: false, busy: true, picked: null, gain: null, clue: null, save }
    this.stage.onFrame = (dt) => this.tick(dt); callRacer(save.racer.name)
  }
  subscribe = (f: () => void) => { this.subs.add(f); return () => { this.subs.delete(f) } }
  snapshot = () => this.ui
  private set(p: Partial<Ui>) { this.ui = { ...this.ui, ...p }; this.subs.forEach((f) => f()) }
  get save() { return this.ui.save }
  patch(p: Partial<GameSave>) { this.set({ save: saveSlot({ ...this.save, ...p }) }) }

  async begin() {
    await Promise.all([this.stage.dressHero(this.save.racer), this.stage.loadCast()]); if (!this.alive) return
    const r = ROOMS[this.save.room]; await this.enter(this.save.room, r.start[0], r.start[1]); await this.settle()
  }
  dispose() { this.alive = false; hush(); this.pending?.(); this.stage.dispose() }
  async redress() { callRacer(this.save.racer.name); await this.stage.dressHero(this.save.racer) }

  // ------------------------------------------------ rooms
  private async enter(room: RoomId, x?: number, y?: number) {
    const st = this.stage; st.fadeTo = 0; await this.wait(0.26); if (room !== this.save.room) this.patch({ room })
    const R = ROOMS[room]; await st.setRoom(R.look(this.save), !!this.save.flags.rexAwake); if (!this.alive) return
    st.nightTo = st.night = isNight(this.save) ? 1 : 0; this.refresh(true)
    if (!R.noHero) { const px = x ?? R.start[0], py = y ?? R.start[1]; st.put('hero', X(px), Y(py), px > 50) }
    st.release(); st.cam = { x: W / 2 + ((R.noHero ? 50 : (x ?? R.start[0])) - 50) * 4, y: H * 0.56, z: 1.1 }; st.fadeTo = 1; playMusic(isNight(this.save) && room !== 'bay' && room !== 'arena' ? 'night' : R.music); this.idle = 0
  }
  /** Bring props, cast and room effects in line with the story so far. */
  private refresh(fresh = false) {
    const s = this.save, st = this.stage, R = ROOMS[s.room]; if (st.look) st.look = R.look(s); st.bg2To = s.flags.rexAwake ? 1 : 0
    st.props = propsIn(s).map((p) => ({ id: p.id, src: p.art === '@car' ? (this.carPic ?? 'art/items/wheel.webp') : p.art, x: X(p.x), y: Y(p.y), w: p.w, h: p.art === '@car' ? p.w * 0.5 : p.w, rot: p.art === '@car' && !s.flags.wheelOn ? 0.035 : p.rot, float: p.float, shine: p.shine, shadow: p.shadow, z: p.z, alpha: 1 })).filter((p) => p.id !== 'car' || this.carPic)
    // painted arrows mark every open door
    for (const q of spotsIn(s)) { const e = q.exit; if (e) { const [r, n] = e.dir === 'l' ? [Math.PI, [-12, 0]] : e.dir === 'r' ? [0, [12, 0]] : [-Math.PI / 2, [0, -10]]; st.props.push({ id: q.id, src: 'art/items/arrow.webp', x: X(e.at[0]), y: Y(e.at[1]), w: e.dir === 'u' ? 54 : 78, rot: r as number, nudge: n as [number, number], shadow: false, z: e.dir === 'u' ? 0 : 5000, alpha: 0.96 }) } }
    if (s.room === 'garage' && s.act !== 2 && s.act !== 4 && (s.act > 2 || (s.flags.rexAwake && s.flags.carDone))) st.props.push({ id: 'gateArrow', src: 'art/items/arrow.webp', x: X(88.5), y: Y(52), w: 62, rot: -Math.PI / 2, nudge: [0, -10], shadow: false, z: 0, alpha: 0.96 })
    const on = castIn(s), ids = new Set(on.map((c) => c.id))
    for (const a of st.actors.values()) if (a.id !== 'hero' && !ids.has(a.id) && fresh) a.shown = false
    for (const c of on) { const a = st.actor(c.id); if (!a.shown || fresh) st.put(c.id, X(c.x), Y(c.y), c.flip ?? false); a.broken = c.broken?.(s) ?? false; if (c.sad?.(s)) st.play(c.id, 'sad'); else if (a.act === 'sad') st.play(c.id, 'idle') }
    if (R.props.some((p) => p.art === '@car')) void this.shootCar()
  }
  private carPic: HTMLCanvasElement | null = null; private carKey = ''
  private async shootCar() { const k = JSON.stringify([this.save.car, this.save.flags.wheelOn]); if (k === this.carKey) return; this.carKey = k; this.carPic = await carSprite(this.save.car, !this.save.flags.wheelOn); if (this.alive) this.refresh() }

  // ------------------------------------------------ player input
  tapAt(cx: number, cy: number) {
    playSfx('tap'); this.idle = 0; this.stage.beacon = null
    if (this.ui.ask || this.ui.game || this.ui.race || this.ui.custom || this.ui.podium) return
    if (this.ui.busy) { if (this.ui.line || this.ui.card) { hush(); this.skip?.() } return }
    const [x, y] = this.stage.toArt(cx, cy), px = (x / W) * 100, py = (y / H) * 100, s = this.save
    const prop = propsIn(s).find((p) => p.id !== 'car' && Math.abs(X(p.x) - x) < p.w * 0.7 && Math.abs(Y(p.y) - y) < p.w * 0.7); if (prop) return void this.go(prop.id)
    const exit = spotsIn(s).find((q) => q.exit && px > q.area[0] - 1 && px < q.area[2] + 1 && py > q.area[1] - 1 && py < q.area[3] + 1)
    const who = this.stage.hitActor(x, y); if (who && who !== 'hero') return void this.go(who)
    if (exit) return void this.go(exit.id)
    if (who === 'hero') { this.stage.play('hero', (['giggle', 'cheer', 'dance'] as const)[this.seq++ % 3], 1.4); playSfx('pop'); return }
    const spot = spotsIn(s).find((q) => px > q.area[0] && px < q.area[2] && py > q.area[1] && py < q.area[3]); if (spot) return void this.go(spot.id)
    const R = ROOMS[s.room]; if (R.noHero) return
    const [a, b, c, d] = R.walk; this.stage.burst(x, y, 'sparkle', 4); void this.stage.walk('hero', X(Math.max(a, Math.min(c, px))), Y(Math.max(b, Math.min(d, py))))
  }
  /** Walk to something and do the obvious thing with it. */
  async go(id: string) {
    if (this.ui.busy) return
    const s = this.save, R = ROOMS[s.room], spot = spotsIn(s).find((q) => q.id === id), prop = propsIn(s).find((q) => q.id === id), cast = this.stage.actors.get(id as RigId), item = this.ui.picked, st = this.stage, me = ++this.seq
    let at = spot?.stand ?? prop?.stand, look = spot?.aim?.[0] ?? (spot ? (spot.area[0] + spot.area[2]) / 2 : prop?.x ?? 50)
    if (cast?.shown) { const cx = (cast.x / W) * 100, hx = (st.actor('hero').x / W) * 100, side = (id === 'rex' ? 17 : 12) * (hx < cx ? -1 : 1), want = cx + side; at = [want < 4 || want > 96 ? cx - side : want, Math.min(97, (cast.y / H) * 100 + 2)]; look = cx }
    if (!at) return
    if (!R.noHero) { await st.walk('hero', X(at[0]), Y(at[1])); if (me !== this.seq || this.ui.busy) return; st.faceTo('hero', X(look)); if (cast?.shown && id !== 'rex') st.faceTo(id as RigId, st.actor('hero').x) }
    this.set({ picked: null })
    if (spot?.exit) { playSfx('step'); this.set({ busy: true }); await this.enter(spot.exit.to, spot.exit.arrive[0], spot.exit.arrive[1]); this.set({ busy: false }); return void this.settle() }
    if (spot?.boing) { const [bx, by, rx, ry] = spot.boing; st.boing(X(bx), Y(by), rx, ry, 0.045) }
    const steps = item ? useItem(s, item, id) : tap(s, id); await this.run(steps)
  }
  pick(i: ItemId) { this.idle = 0; if (this.ui.busy) return; playSfx('pop'); const on = this.ui.picked === i; this.set({ picked: on ? null : i }); if (!on) { void this.voice('hero', `I have ${ITEM_NAME[i]}!`) } }
  /** Sparky on the radio: says the goal out loud and lights the way. */
  async help() { if (this.ui.busy) return; this.idle = 0; playSfx('beep'); this.point(); this.set({ line: { who: 'sparky', text: withName(goal(this.save).say) } }); await this.voice('sparky', goal(this.save).say); if (!this.ui.busy) this.set({ line: null }) }
  repeat() { if (this.last) void this.voice(this.last.who, this.last.text) }
  openCar() { if (!this.ui.busy) void this.run([['custom'], ['refresh']]) }
  skipCard() { this.skip?.() }
  /** Leave a race early: nothing is lost, the script simply stops where it was. */
  quitRace() { this.quit = true; this.answer() }
  private quit = false
  answer(v?: unknown) { const f = this.pending; this.pending = null; f?.(v) }
  /** The next thing to tap to move the story forward: a door, a friend or an object. */
  nextTap(): string { const g = goal(this.save), door = routeTo(this.save, g.room); return door?.id ?? g.id }
  private point() {
    const s = this.save, g = goal(s), sp = routeTo(s, g.room); let p: [number, number] | null = null
    if (sp) p = sp.exit ? [X(sp.exit.at[0]), Y(sp.exit.at[1])] : [X(sp.aim?.[0] ?? 50), Y(sp.aim?.[1] ?? 50)]
    else { const a = this.stage.actors.get(g.id as RigId), pr = propsIn(s).find((q) => q.id === g.id), q = spotsIn(s).find((k: Spot) => k.id === g.id); if (a?.shown) p = this.stage.headOf(a.id); else if (pr) p = [X(pr.x), Y(pr.y)]; else if (q) p = q.aim ? [X(q.aim[0]), Y(q.aim[1])] : [X((q.area[0] + q.area[2]) / 2), Y((q.area[1] + q.area[3]) / 2)] }
    this.stage.beacon = p && { x: p[0], y: p[1] }
  }
  private tick(dt: number) {
    if (this.ui.busy || this.ui.race || this.ui.game) { this.idle = 0; return }
    const before = this.idle; this.idle += dt; if (before < 9 && this.idle >= 9) this.point()
    if (this.idle > 26 + this.nagged * 14) { this.nagged = Math.min(4, this.nagged + 1); void this.help() }
  }

  // ------------------------------------------------ script runner
  private skip: (() => void) | null = null
  private wait(s: number) { return new Promise<void>((ok) => window.setTimeout(ok, s * 1000)) }
  private async voice(who: SpeakerId, text: string) {
    const rig = RIG_OF[who]; this.last = { who, text }; const a = rig && this.stage.actors.get(rig); if (a) a.talking = true
    if (who === 'rex' && clipFor(who, text)) { playSfx('growl'); await speak(who, text) } else if (who === 'rex') { playSfx('roar'); await new Promise<void>((ok) => { this.skip = ok; window.setTimeout(ok, 1100) }) } else await speak(who, text)
    this.skip = null; if (a) a.talking = false
  }
  private async settle() { if (!this.alive) return; const o = opening(this.save); if (o.length) await this.run(o); else this.set({ busy: false }) }

  async run(steps: Step[]): Promise<void> {
    if (!steps.length) return; this.set({ busy: true, line: null }); this.stage.stop('hero'); this.quit = false; await this.steps(steps); if (!this.alive) return
    this.set({ line: null, busy: false }); this.stage.release(); this.idle = 0; this.nagged = 0; saveSlot(this.save); await this.settle()
  }
  private ask<K extends keyof Ui>(k: K, v: Ui[K]): Promise<unknown> { return new Promise((ok) => { this.pending = ok; this.set({ line: null, [k]: v } as Partial<Ui>) }) }

  private async steps(list: Step[]): Promise<void> {
    const st = this.stage, lines = list.flatMap((q) => (q[0] === 'say' ? [[q[1], q[2]] as [SpeakerId, string]] : [])); let said = 0; preload(lines.slice(0, 3))
    for (const q of list) {
      if (!this.alive) return
      switch (q[0]) {
        case 'say': { said++; preload(lines.slice(said, said + 2)); const [, who, text, act] = q, rig = RIG_OF[who]; if (rig && act) st.play(rig, act, 1.2 + text.length * 0.055); if (rig && rig !== 'hero' && st.actors.get('hero')?.shown && st.actors.get(rig)?.shown) st.faceTo(rig, st.actor('hero').x); this.set({ line: { who, text: withName(text) } }); await this.voice(who, text); await this.wait(0.12); break }
        case 'walk': await st.walk(q[1], X(q[2]), Y(q[3])); break
        case 'put': st.put(q[1], X(q[2]), Y(q[3]), q[4]); break
        case 'leave': await st.walk(q[1], X(q[2]), Y(q[3]), 1.5); st.actor(q[1]).shown = false; break
        case 'act': st.play(q[1], q[2], q[3]); break
        case 'look': st.faceTo(q[1], X(q[2])); break
        case 'sfx': playSfx(q[1]); break
        case 'wait': await this.wait(q[1]); break
        case 'give': if (!this.save.inventory.includes(q[1])) { this.patch({ inventory: [...this.save.inventory, q[1]] }); playSfx('pickup'); this.set({ gain: q[1], line: null }); await this.wait(1.25); this.set({ gain: null }) } break
        case 'take': this.patch({ inventory: this.save.inventory.filter((i) => i !== q[1]) }); break
        case 'set': this.patch({ flags: { ...this.save.flags, [q[1]]: true }, upgrades: q[1] === 'turboIn' ? { ...this.save.upgrades, turbo: true } : q[1] === 'gotMap' ? { ...this.save.upgrades, stuntWings: true } : this.save.upgrades }); break
        case 'clue': if (!this.save.clues.includes(q[1])) this.patch({ clues: [...this.save.clues, q[1]] }); playSfx('sparkle'); this.set({ clue: q[1], line: null }); await this.wait(1.7); this.set({ clue: null }); break
        case 'cam': st.camera(X(q[1]), Y(q[2]), q[3]); await this.wait(0.5); break
        case 'camoff': st.release(); await this.wait(0.35); break
        case 'room': await this.enter(q[1], q[2], q[3]); break
        case 'refresh': this.refresh(); break
        case 'burst': st.burst(X(q[1]), Y(q[2]), q[3], q[4]); break
        case 'boing': st.boing(X(q[1]), Y(q[2]), q[3], q[4]); break
        case 'music': playMusic(q[1]); break
        case 'card': { this.set({ card: q[1], line: null }); playSfx('fanfare'); let up = true; const [no, name] = CARD[q[1]]; preload([['narrator', `${no}. ${name}!`]]); await new Promise<void>((ok) => { this.skip = ok; window.setTimeout(() => { if (up && this.alive) void speak('narrator', `${no}. ${name}!`).then(() => window.setTimeout(ok, 500)) }, 1300) }); up = false; this.skip = null; hush(); this.set({ card: null }); break }
        case 'act!': this.patch({ act: q[1], upgrades: q[1] === 2 ? { ...this.save.upgrades, gripWheels: true } : q[1] === 3 ? { ...this.save.upgrades, sparkleSpeed: true } : this.save.upgrades }); break
        case 'game': playMusic('locker'); await this.ask('game', q[1]); this.set({ game: null }); playMusic(ROOMS[this.save.room].music); break
        case 'race': { st.pause(true); await this.ask('race', q[1]); this.set({ race: null }); st.pause(false); playMusic(ROOMS[this.save.room].music); if (this.quit) return; break }
        case 'custom': await this.ask('custom', true); this.set({ custom: false }); break
        case 'podium': await this.ask('podium', true); this.set({ podium: false }); break
        case 'ask': { const i = (await this.ask('ask', q[1].map(({ icon, say }) => ({ icon, say })))) as number | undefined; this.set({ ask: null }); const o = q[1][i ?? 0]; if (i !== undefined) await this.steps(o.then); break }
      }
    }
  }
}
