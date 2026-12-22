import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { DYLAN_PRESET, createNewSave } from '../game/defaults'
import { castIn, ITEM_ART, propsIn, ROOMS, routeTo, spotsIn } from '../story/rooms'
import { goal, opening, tap, useItem, type Step } from '../story/script'
import { saveAtAct } from '../save/storage'
import type { ActNo, GameSave, ItemId, RoomId } from '../types'

/** Plays script steps on the save alone: no pictures, no sound. */
function play(s: GameSave, steps: Step[], choose = 0, log: string[] = []): GameSave {
  for (const q of steps) {
    if (q[0] === 'say') log.push(q[2])
    if (q[0] === 'give' && !s.inventory.includes(q[1])) s = { ...s, inventory: [...s.inventory, q[1]] }
    if (q[0] === 'take') s = { ...s, inventory: s.inventory.filter((i) => i !== q[1]) }
    if (q[0] === 'set') s = { ...s, flags: { ...s.flags, [q[1]]: true } }
    if (q[0] === 'clue' && !s.clues.includes(q[1])) s = { ...s, clues: [...s.clues, q[1]] }
    if (q[0] === 'act!') s = { ...s, act: q[1] }
    if (q[0] === 'room') s = { ...s, room: q[1] }
    if (q[0] === 'ask') s = play(s, q[1][choose % q[1].length].then, choose, log)
  }
  return s
}
function settle(s: GameSave, log?: string[]) { for (let i = 0; i < 3; i++) { const o = opening(s); if (!o.length) break; s = play(s, o, 0, log) } return s }
/** Do whatever Sparky's hint says, over and over. */
function follow(s: GameSave, choose = 0, log: string[] = [], games: string[] = []) {
  s = settle(s, log); let n = 0
  while (s.act < 5 && n++ < 140) {
    const g = goal(s), door = routeTo(s, g.room)
    if (s.room !== g.room && !door) throw new Error(`no way from ${s.room} to ${g.room} (act ${s.act})`)
    if (door?.exit) { s = { ...s, room: door.exit.to }; continue }
    const id = door?.id ?? g.id
    const there = [...spotsIn(s), ...propsIn(s), ...castIn(s)].some((q) => q.id === id)
    if (!there) throw new Error(`hint points at "${id}", which is not in ${s.room} (act ${s.act})`)
    const steps = tap(s, id); steps.forEach((q) => { if (q[0] === 'game' || q[0] === 'race') games.push(q[1]) }); s = settle(play(s, steps, choose, log), log)
  }
  return { s, n }
}

describe('the story', () => {
  it('can be finished by following the hints, whichever answers are picked', () => {
    for (const choose of [0, 1, 2]) { const { s, n } = follow(createNewSave(0, DYLAN_PRESET), choose); expect(s.act).toBe(5); expect(n).toBeLessThan(80); expect(s.inventory).toContain('cup'); expect(s.clues).toHaveLength(3) }
  })
  it('uses all nine mini-games and all four races', () => {
    const games: string[] = []; follow(createNewSave(0, DYLAN_PRESET), 0, [], games)
    for (const g of ['rummage', 'wheel', 'windup', 'mix', 'rev', 'shark', 'gears', 'cup', 'pit', 'rookie', 'turbo', 'stunt', 'championship']) expect(games).toContain(g)
  })
  it('can be picked up from the start of any act', () => {
    for (const a of [1, 2, 3, 4] as ActNo[]) expect(follow(saveAtAct(createNewSave(0, DYLAN_PRESET), a)).s.act).toBe(5)
  })
  it('keeps every spoken line short enough for a five-year-old', () => {
    const log: string[] = []; follow(createNewSave(0, DYLAN_PRESET), 0, log); expect(log.length).toBeGreaterThan(90)
    for (const l of log) expect(l.split(' ').length, l).toBeLessThanOrEqual(24)
  })
  it('never dead-ends on a wrong guess: every tap and every item gets an answer', () => {
    for (const a of [1, 2, 3, 4, 5] as ActNo[]) for (const room of Object.keys(ROOMS) as RoomId[]) {
      const s: GameSave = { ...saveAtAct(createNewSave(0, DYLAN_PRESET), a), room }
      for (const q of [...spotsIn(s).filter((k) => !k.exit), ...propsIn(s), ...castIn(s)]) { expect(tap(s, q.id).length, `${a} ${room} ${q.id}`).toBeGreaterThan(0); for (const i of Object.keys(ITEM_ART) as ItemId[]) expect(useItem(s, i, q.id).length).toBeGreaterThan(0) }
    }
  })
})

describe('the rooms', () => {
  it('has a painting for every room and prop', () => {
    const art = new Set<string>(Object.values(ITEM_ART)), s = saveAtAct(createNewSave(0, DYLAN_PRESET), 1)
    for (const r of Object.values(ROOMS)) { const l = r.look(s); art.add(l.bg); if (l.bg2) art.add(l.bg2); r.props.forEach((p) => p.art !== '@car' && art.add(p.art)) }
    for (const f of art) expect(existsSync(`public/${f}`), f).toBe(true)
  })
  it('keeps characters and doors inside the picture', () => {
    for (const r of Object.values(ROOMS)) { for (const c of r.cast) { expect(c.x).toBeGreaterThan(3); expect(c.x).toBeLessThan(97); expect(c.y).toBeLessThanOrEqual(97) } for (const q of r.spots) if (q.exit) { expect(q.exit.at[0]).toBeGreaterThanOrEqual(4); expect(q.exit.at[0]).toBeLessThanOrEqual(96) } }
  })
})
