import { useEffect, useRef, useState } from 'react'
import type { GameSave, TrackId } from '../types'
import { startRaceView, type RaceHandle } from '../race/view'
import { RACES, type Event, type RaceState } from '../race/sim'
import { assetUrl } from '../data/assets'
import { engine, playMusic, playSfx, startEngine, stopEngine } from '../audio/audio'
import { preload, speak } from '../audio/speech'
import { HeroFace } from '../stage/HeroView'
import { Icon } from './Icon'

const TUNE: Record<TrackId, string> = { rookie: 'race', turbo: 'race2', stunt: 'chase', championship: 'final' }
const PLACE = ['', '1st', '2nd', '3rd', '4th', '5th']
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)]
/** The race itself. React only draws the dashboard, a few times a second; the engine owns the frame loop. */
export function Race({ save, track, onDone, onQuit }: { save: GameSave; track: TrackId; onDone: () => void; onQuit: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null), h = useRef<RaceHandle>(null), R = RACES[track], quiet = useRef(0), [again, setAgain] = useState(0), [err, setErr] = useState(false)
  const [ui, setUi] = useState({ place: R.rivals.length + 1, lap: 1, stars: 0, energy: 0.4, air: false, count: 3, started: false, done: false, won: false, me: 0, them: [] as number[], turbo: false, hits: 0 }), [pop, setPop] = useState<{ t: string; k: number } | null>(null), [held, setHeld] = useState(0), [paused, setPaused] = useState(false)
  useEffect(() => {
    const call = (t: string, gap = 0) => { const n = performance.now(); if (n < quiet.current) return; quiet.current = n + gap; void speak('announcer', t) }; let k = 0, tick = 0
    const flash = (t: string) => setPop({ t, k: ++k })
    const on = (e: Event, d: number | undefined, s: RaceState) => {
      if (e === 'count') { playSfx('count'); quiet.current = 0; call(String(d)) } if (e === 'go') { playSfx('go'); quiet.current = 0; call('Go!', 1500); flash('GO!') } if (e === 'star') playSfx('star'); if (e === 'boost') { playSfx('turbo'); flash('ZOOM!') } if (e === 'turbo') { playSfx('turbo'); flash('TURBO!'); call(pick(['Turbo!', 'Whoosh!', 'So fast!']), 3000) } if (e === 'empty') playSfx('wrong')
      if (e === 'jump') playSfx('boing'); if (e === 'trick') { playSfx('sparkle'); flash('WOW!'); call(pick(['Awesome trick!', 'What a flip!', 'Wow!']), 3500) } if (e === 'land') playSfx('bump'); if (e === 'spin') { playSfx('crash'); call(pick(['Whoopsie!', 'Spin around!', 'Whoa! Keep going!']), 3000) } if (e === 'cone') playSfx('clank'); if (e === 'rail' || e === 'bump') playSfx('bump')
      if (e === 'pass') { playSfx('zoom'); if (d === 1) { flash('1st!'); call('{n} is in first place!', 3500) } else call(pick(['Nice pass!', 'Zoom! You passed one!']), 3500) } if (e === 'lastlap') { flash('LAST LAP!'); quiet.current = 0; call('Last lap!', 2500) } if (e === 'caught') { playSfx('horn'); playSfx('roar'); flash(d === 1 ? 'HONK! 2 more!' : 'HONK! 1 more!'); quiet.current = 0; call(d === 1 ? 'Honk honk! He\'s still asleep! Catch him again!' : 'Almost! One more time!', 3000) }
      if (e === 'woke') { playSfx('horn'); playSfx('fanfare'); playSfx('cheer'); quiet.current = 0; call('Honk! Rex is awake! You did it!', 6000) } if (e === 'finish') { playSfx('fanfare'); playSfx('cheer'); if (d === 1) { playSfx('firework'); window.setTimeout(() => playSfx('firework'), 700) } quiet.current = 0; call(d === 1 ? '{n} wins the race!' : 'Great race, {n}!', 6000) } if (s.finished && h.current) h.current.input.go = false
    }
    playMusic(TUNE[track]); startEngine(); preload(['3', '2', '1', 'Go!', 'Turbo!', 'Whoosh!', 'So fast!', 'Awesome trick!', 'What a flip!', 'Wow!', 'Whoopsie!', 'Nice pass!', '{n} is in first place!', 'Last lap!', '{n} wins the race!'].map((t) => ['announcer', t])); let v: RaceHandle | null = null
    try {
      v = startRaceView(ref.current!, { track, easy: save.neverFail, upgrades: save.upgrades, car: save.car, racer: save.racer }, (s) => { engine(Math.min(1.6, s.me.v / 43), s.turbo > 0 || s.pad > 0, s.me.y > 0.4); if (++tick % 6) return; const L = v ? v.path.length * s.laps : 1; setUi({ place: s.place, lap: s.lap, stars: s.stars, energy: s.energy, air: s.me.y > 0.4 && !s.trickDone, count: Math.max(1, Math.ceil(s.count - 0.6)), started: s.started, done: s.finished, won: s.won, me: s.rex ? Math.max(0, 1 - (s.rex.s - s.me.s) / 110) : s.me.s / L, them: s.rivals.map((r) => r.s / L), turbo: s.turbo > 0, hits: s.rex?.hits ?? 0 }) }, on); h.current = v
      if (track === 'stunt') { quiet.current = 0; call('Catch Rex and honk three times to wake him up!', 2600) } ;(window as unknown as { __race?: RaceHandle }).__race = v
    } catch (e) { console.error(e); setErr(true) }
    const key = (d: boolean) => (e: KeyboardEvent) => { const i = h.current?.input; if (!i) return; const q = e.key.toLowerCase(); if (q === 'arrowleft' || q === 'a') i.left = d; else if (q === 'arrowright' || q === 'd') i.right = d; else if (q === ' ' || q === 'arrowup' || q === 'w' || q === 'enter') { i.go = d; if (q === ' ') e.preventDefault() } }, kd = key(true), ku = key(false), vis = () => { if (document.hidden) { h.current?.pause(true); setPaused(true) } }
    addEventListener('keydown', kd); addEventListener('keyup', ku); document.addEventListener('visibilitychange', vis)
    return () => { v?.stop(); h.current = null; stopEngine(); removeEventListener('keydown', kd); removeEventListener('keyup', ku); document.removeEventListener('visibilitychange', vis) }
  }, [track, again]) // eslint-disable-line react-hooks/exhaustive-deps
  const steer = (d: -1 | 0 | 1) => { const i = h.current?.input; if (i) { i.left = d < 0; i.right = d > 0 } setHeld(d) }, go = (b: boolean) => { const i = h.current?.input; if (i) i.go = b }, retry = ui.done && !ui.won && track === 'championship', hold = (v: boolean) => { h.current?.pause(v); setPaused(v) }
  const pad = (d: -1 | 1) => ({ onPointerDown: (e: React.PointerEvent) => { e.currentTarget.setPointerCapture(e.pointerId); steer(d) }, onPointerUp: () => steer(0), onPointerCancel: () => steer(0), onContextMenu: (e: React.MouseEvent) => e.preventDefault() })
  return (
    <div className="race" data-testid="race-view"><canvas key={again} ref={ref} data-testid="race-canvas" />
      {err && <div className="veil"><div className="panel ask-del"><p>This device can't show the 3D race.</p><button type="button" className="btn go" onClick={onDone}>Skip ahead</button></div></div>}
      {!ui.done && <><button type="button" className="steer l" aria-label="Steer left" data-testid="race-left" {...pad(-1)}><span className={held < 0 ? 'on' : ''}><Icon n="left" /></span></button><button type="button" className="steer r" aria-label="Steer right" data-testid="race-right" {...pad(1)}><span className={held > 0 ? 'on' : ''}><Icon n="right" /></span></button></>}
      <div className="hud-top">{R.chase ? <div className="badge">{[0, 1, 2].map((i) => <i key={i} className={`honk ${ui.hits > i || ui.done ? 'on' : ''}`}><img src={assetUrl('art/sprites/item-horn.webp')} alt="" /></i>)}</div> : <div className={`badge place p${ui.place}`} data-testid="place">{PLACE[ui.place]}</div>}
        <div className="track" aria-hidden="true">{R.chase ? <i className="fig rexf" style={{ left: '96%' }}><img src={assetUrl('art/sprites/char-robodino.webp')} alt="" /></i> : <i className="flag" />}{R.rivals.map((r, i) => r.who !== 'kart' && <i key={r.name} className="fig" style={{ left: `${Math.min(96, (ui.them[i] ?? 0) * 96)}%` }}><img src={assetUrl(`art/portrait-${r.who}.webp`)} alt="" /></i>)}<i className="fig me" style={{ left: `${Math.min(96, ui.me * 96)}%` }}><HeroFace racer={save.racer} /></i></div>
        <div className="badge stars"><Icon n="star" />{ui.stars}</div><button type="button" className="round" aria-label="Pause" onClick={() => hold(true)}><Icon n="pause" /></button></div>
      {!ui.started && !err && <div className="count" key={ui.count}>{ui.count}</div>}{pop && <div className="pop" key={pop.k}>{pop.t}</div>}
      {!ui.done && <button type="button" className={`gobtn ${ui.air ? 'trick' : ui.energy > 0.18 ? 'full' : ''} ${ui.turbo ? 'burn' : ''}`} style={{ '--e': `${ui.energy * 360}deg` } as React.CSSProperties} aria-label={ui.air ? 'Trick' : 'Turbo'} data-testid="race-go" onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); go(true) }} onPointerUp={() => go(false)} onPointerCancel={() => go(false)} onContextMenu={(e) => e.preventDefault()}><b>{ui.air ? <Icon n="star" /> : <img src={assetUrl('art/sprites/item-turbo.webp')} alt="" />}</b></button>}
      {ui.done && <div className="finish"><div className="finish-t">{R.chase ? 'You woke Rex!' : ui.won ? 'You win!' : 'Good race!'}</div><div className="row">{retry ? <button type="button" className="btn big go" onClick={() => { setAgain(again + 1); setUi({ ...ui, done: false, started: false, stars: 0, lap: 1 }) }}><Icon n="again" /> Race again</button> : <button type="button" className="btn big go" data-testid="race-continue" onClick={onDone}><Icon n="check" /></button>}</div></div>}
      {paused && !ui.done && <div className="veil"><div className="panel ask-del"><button type="button" className="btn big go" onClick={() => hold(false)} aria-label="Keep racing"><Icon n="right" /></button><button type="button" className="btn ghost" onClick={onQuit}>Leave race</button></div></div>}
    </div>
  )
}
