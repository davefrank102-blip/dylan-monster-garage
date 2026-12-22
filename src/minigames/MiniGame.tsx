import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as PE, type ReactNode } from 'react'
import type { CarCustomization, GameId, SpeakerId } from '../types'
import { assetUrl } from '../data/assets'
import { playSfx } from '../audio/audio'
import { speak } from '../audio/speech'
import { carSprite, wheelSpot } from '../three/carSprite'

interface P { done: () => void; say: (t: string, who?: SpeakerId) => void; car: CarCustomization }
const art = (f: string) => assetUrl(`art/${f}`)
const later = (f: () => void, s: number) => window.setTimeout(f, s * 1000)
const HELP: Record<GameId, [string, string]> = {
  rummage: ['Dig, dig, dig! Tap the junk to throw it out. Find the wrench!', 'garage-floor'], wheel: ['Put the wheel on the car!', 'paint-turbo-bay'], windup: ['Turn the key around and around!', 'garage-floor'], mix: ['Tap two paints to mix them!', 'paint-turbo-bay'],
  rev: ['Hold the button. Let go when it\'s green!', 'dyno-test-tunnel'], shark: ['Wait for the shark to open wide. Then grab the gear!', 'shark-bay-dock'], gears: ['Put each gear on its spot!', 'stunt-arena'], cup: ['Put the Cup back together!', 'champions-hall'], pit: ['Watch and listen. Then you do it!', 'garage-open'],
}
export function MiniGame({ id, car, onDone }: { id: GameId; car: CarCustomization; onDone: () => void }) {
  const [won, setWon] = useState(false), once = useRef(false), say = useCallback((t: string, who: SpeakerId = 'narrator') => void speak(who, t), [])
  useEffect(() => { say(HELP[id][0]) }, [id, say])
  const done = useCallback(() => { if (once.current) return; once.current = true; setWon(true); playSfx('fanfare'); playSfx('cheer'); later(onDone, 1.5) }, [onDone])
  const G = GAMES[id]
  return (
    <div className={`mg mg-${id}`} data-testid={`game-${id}`}>
      <div className="mg-bg" style={{ backgroundImage: `url(${art(`bg-${HELP[id][1]}.webp`)})` }} />
      <G done={done} say={say} car={car} />
      <button type="button" className="round mg-help" aria-label="Say it again" onClick={() => say(HELP[id][0])}><img src={art('portrait-sparky.webp')} alt="" /></button>
      {won && <div className="mg-win" aria-hidden="true">{Array.from({ length: 26 }, (_, i) => <i key={i} style={{ '--a': `${i * 13.8}deg`, '--c': ['#e23b2f', '#1f6bff', '#ffd21f', '#35a84a', '#ff7a18'][i % 5], '--d': `${180 + (i % 4) * 70}px` } as CSSProperties} />)}</div>}
    </div>
  )
}

/** Pick something up and drop it on a target. Snaps when close, floats home when not. A plain tap also counts, for small fingers. */
function Drag({ to, home, size, children, onHit, locked, scale = 1 }: { to: [number, number]; home: [number, number]; size: number; children: ReactNode; onHit: () => void; locked?: boolean; scale?: number }) {
  const [p, setP] = useState(home), [on, setOn] = useState(false), box = useRef<HTMLDivElement>(null), at = locked ? to : p
  const move = (e: PE) => { if (!on || locked) return; const r = box.current!.parentElement!.getBoundingClientRect(); setP([((e.clientX - r.left) / r.width) * 100, ((e.clientY - r.top) / r.height) * 100]) }
  const up = () => { if (!on) return; setOn(false); const r = box.current!.parentElement!.getBoundingClientRect(), d = Math.hypot(((p[0] - to[0]) * r.width) / 100, ((p[1] - to[1]) * r.height) / 100); if (d < Math.max(70, r.width * 0.1)) onHit(); else { setP(home); playSfx('boing') } }
  return <div ref={box} className={`drag ${on ? 'held' : ''} ${locked ? 'set' : ''}`} style={{ left: `${at[0]}%`, top: `${at[1]}%`, width: `${size}%`, '--k': locked ? scale : 1 } as CSSProperties} onPointerDown={(e) => { if (locked) return; e.currentTarget.setPointerCapture(e.pointerId); setOn(true); playSfx('pop') }} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>{children}</div>
}
const Img = ({ f, ...q }: { f: string; className?: string; style?: CSSProperties }) => <img src={art(f)} alt="" draggable={false} {...q} />

// ------------------------------------------------------------ dig through the toolbox
function Rummage({ done, say }: P) {
  const junk = useMemo(() => { const f = ['items/duck.webp', 'items/boot.webp', 'items/sock.webp', 'items/banana.webp', 'items/spring.webp', 'sprites/item-paint-cans.webp', 'items/sponge.webp', 'sprites/item-horn.webp']; return Array.from({ length: 13 }, (_, i) => ({ f: f[i % f.length], x: 50 + (i < 5 ? (i - 2) * 9 : ((i * 37) % 60) - 30), y: 58 + ((i * 23) % 24) - 12, r: ((i * 71) % 90) - 45 })) }, []), [out, setOut] = useState<number[]>([]), [got, setGot] = useState(false)
  const joke = ['A rubber duck! Quack!', 'A stinky old boot!', 'Yuck! A smelly sock!', 'A banana peel!', 'Boing! A spring!']
  return <div className="mg-stage chest"><div className="chest-in" />
    <button type="button" className={`junk prize ${got ? 'got' : ''}`} style={{ left: '50%', top: '60%' }} aria-label="wrench" data-testid="prize" onClick={() => { if (out.length < 4) return; setGot(true); playSfx('sparkle'); done() }}><Img f="sprites/item-wrench.webp" /></button>
    {junk.map((j, i) => <button type="button" key={i} aria-label="junk" className={`junk ${out.includes(i) ? 'out' : ''}`} style={{ left: `${j.x}%`, top: `${j.y}%`, '--r': `${j.r}deg`, '--x': `${(i % 2 ? 1 : -1) * (55 + i * 4)}vw`, zIndex: 30 - i } as CSSProperties} onClick={() => { if (out.includes(i)) return; setOut([...out, i]); playSfx(['squeak', 'crash', 'boing', 'zoom', 'boing', 'clank'][i % 6]); if (i < 5) say(joke[i], 'hero') }}><Img f={j.f} /></button>)}
    <div className="chest-front" /></div>
}
// ------------------------------------------------------------ fit the wheel, then tighten five nuts
function Wheel({ done, say, car }: P) {
  const [pic, setPic] = useState(''), [on, setOn] = useState(false), [nuts, setNuts] = useState<number[]>([]), spot = useMemo(() => wheelSpot(), [])
  useEffect(() => { void carSprite(car, true).then((c) => setPic(c.toDataURL())) }, [car])
  const X = spot[0] * 100, Y = spot[1] * 100, size = spot[2] * 53
  return <div className="mg-stage"><div className="carbox" style={{ '--sx': `${X}%`, '--sy': `${Y}%` } as CSSProperties}>{pic && <img className="bigcar" src={pic} alt="" />}{!on && <span className="ring" style={{ left: `${X}%`, top: `${Y}%`, width: `${size}%` }} />}
    <Drag to={[X, Y]} home={[X - 27, Y + 17]} size={size} locked={on} onHit={() => { setOn(true); playSfx('clank'); later(() => say('Now tap the five bolts!'), 0.4) }}><Img f="items/wheel.webp" /></Drag>
    {on && Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * 6.283 - 1.57; return <button type="button" key={i} aria-label="bolt" className={`nut ${nuts.includes(i) ? 'tight' : ''}`} style={{ left: `${X + Math.cos(a) * size * 0.36}%`, top: `${Y + Math.sin(a) * size * 0.72}%` }} onClick={() => { if (nuts.includes(i)) return; const n = [...nuts, i]; setNuts(n); playSfx('ratchet'); if (n.length === 5) later(done, 0.5) }} /> })}</div></div>
}
// ------------------------------------------------------------ wind the key
function WindUp({ done }: P) {
  const [a, setA] = useState(0), last = useRef<number | null>(null), sum = useRef(0), ref = useRef<HTMLDivElement>(null), NEED = 360 * 3
  const turn = (d: number) => { const b = Math.floor(sum.current / 40); sum.current = Math.min(NEED, sum.current + Math.abs(d)); setA(sum.current); if (Math.floor(sum.current / 40) !== b) playSfx('step'); if (Math.floor(sum.current / 180) !== Math.floor((sum.current - Math.abs(d)) / 180)) playSfx('ratchet'); if (sum.current >= NEED) done() }
  const move = (e: PE) => { if (last.current === null) return; const r = ref.current!.getBoundingClientRect(), k = (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; let d = k - last.current; if (d > 180) d -= 360; if (d < -180) d += 360; last.current = k; if (Math.abs(d) < 90) turn(d) }
  return <div className="mg-stage"><div className="rexcrop" style={{ backgroundImage: `url(${art('bg-garage-floor.webp')})`, transform: `translate(-50%,-50%) scale(${1 + Math.sin(a / 40) * 0.012})` }} />
    <div ref={ref} className="winder" style={{ '--p': `${(a / NEED) * 360}deg` } as CSSProperties} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); const r = ref.current!.getBoundingClientRect(); last.current = (Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) * 180) / Math.PI; turn(14) }} onPointerMove={move} onPointerUp={() => { last.current = null }} onPointerCancel={() => { last.current = null }}><Img f="sprites/item-track-key.webp" style={{ transform: `rotate(${a - 20}deg)` }} />{a < 120 && <span className="spinhint" />}</div></div>
}
// ------------------------------------------------------------ mix two paints
const PAINT = { red: '#e0261c', yellow: '#ffd012', blue: '#1b52e0' } as const, MIXED: Record<string, [string, string]> = { 'red+yellow': ['#ff7a10', 'Orange'], 'blue+yellow': ['#24a83a', 'Green'], 'blue+red': ['#7a32d0', 'Purple'] }
function Mix({ done, say }: P) {
  const want = ['red+yellow', 'blue+yellow', 'blue+red'], [n, setN] = useState(0), [cup, setCup] = useState<(keyof typeof PAINT)[]>([]), [got, setGot] = useState<string | null>(null), busy = useRef(false)
  useEffect(() => { if (n < 3) { const t = later(() => say(`Can you make ${MIXED[want[n]][1].toLowerCase()}?`), n ? 0.2 : 2.6); return () => window.clearTimeout(t) } }, [n]) // eslint-disable-line react-hooks/exhaustive-deps
  const pour = (c: keyof typeof PAINT) => {
    if (busy.current || cup.includes(c)) return; const next = [...cup, c]; setCup(next); playSfx('splash'); if (next.length < 2) { say(c[0].toUpperCase() + c.slice(1)); return }
    busy.current = true; const k = [...next].sort().join('+'); later(() => { setGot(k); playSfx('sparkle'); const ok = k === want[n]; say(ok ? `${MIXED[k][1]}! You did it!` : `You made ${MIXED[k][1].toLowerCase()}! Now let's try for ${MIXED[want[n]][1].toLowerCase()}.`); later(() => { setCup([]); setGot(null); busy.current = false; if (ok) { if (n === 2) done(); setN(n + 1) } }, 1.9) }, 0.7)
  }
  return <div className="mg-stage mix"><div className="wants">{want.map((k, i) => <span key={k} className={i < n ? 'ok' : i === n ? 'now' : ''} style={{ background: MIXED[k][0] }}>{i < n ? '★' : ''}</span>)}</div>
    <div className={`bowl ${got ? 'stir' : ''}`}><i style={{ background: got ? MIXED[got][0] : cup.length ? PAINT[cup[0]] : '#efe4cf' }} />{cup.length > 1 && !got && <i className="half" style={{ background: PAINT[cup[1]] }} />}<Img f="items/paddle.webp" /></div>
    <div className="cans">{(Object.keys(PAINT) as (keyof typeof PAINT)[]).map((c) => <button type="button" key={c} aria-label={c} data-testid={`paint-${c}`} className={`can ${cup.includes(c) ? 'used' : ''}`} style={{ '--c': PAINT[c] } as CSSProperties} onClick={() => pour(c)}><b /></button>)}</div></div>
}
// ------------------------------------------------------------ hold and let go in the green
function Rev({ done, say }: P) {
  const [v, setV] = useState(0), [hold, setHold] = useState(false), [hits, setHits] = useState(0), s = useRef({ v: 0, hold: false, hits: 0, lock: 0 })
  useEffect(() => { let raf = 0, last = performance.now(), hum = 0; const f = (n: number) => { raf = requestAnimationFrame(f); const dt = Math.min(0.05, (n - last) / 1000), q = s.current; last = n; q.lock = Math.max(0, q.lock - dt); q.v = Math.max(0, Math.min(1, q.v + (q.hold ? 0.42 : -0.9) * dt)); setV(q.v); hum += dt; if (q.hold && hum > 0.22) { hum = 0; playSfx(q.v > 0.62 && q.v < 0.92 ? 'star' : 'step') } }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf) }, [])
  const down = () => { s.current.hold = true; setHold(true); playSfx('zoom') }, up = () => { const q = s.current; if (!q.hold) return; q.hold = false; setHold(false); if (q.lock > 0) return; if (q.v > 0.6 && q.v < 0.94) { q.lock = 0.5; q.hits++; setHits(q.hits); playSfx('turbo'); if (q.hits === 3) done(); else say(q.hits === 1 ? 'Vroom! Two more!' : 'Vroom vroom! One more!') } else if (q.v > 0.2) say(q.v < 0.6 ? 'Almost! Hold it a little longer.' : 'Whoa! A little sooner.') }
  const g = v > 0.6 && v < 0.94
  return <div className="mg-stage rev"><div className={`dial ${g ? 'green' : ''}`}><svg viewBox="0 0 200 120"><path d="M20 105A80 80 0 0 1 180 105" stroke="#3a2a1c" strokeWidth="22" fill="none" /><path d="M20 105A80 80 0 0 1 180 105" stroke="#35c84a" strokeWidth="22" fill="none" pathLength={100} strokeDasharray="34 100" strokeDashoffset="-60" /><path d="M20 105A80 80 0 0 1 180 105" stroke="#e23b2f" strokeWidth="22" fill="none" pathLength={100} strokeDasharray="6 100" strokeDashoffset="-94" /><g transform={`rotate(${-90 + v * 180} 100 105)`}><path d="M96 105L100 34L104 105Z" fill="#fff6dc" /><circle cx="100" cy="105" r="11" fill="#e0b000" /></g></svg><Img f="sprites/item-turbo.webp" style={{ filter: `drop-shadow(0 0 ${8 + v * 50}px #ff8a1a) brightness(${0.75 + hits * 0.15 + v * 0.35})`, transform: `scale(${1 + v * 0.12}) rotate(${hold ? Math.sin(v * 60) * 2 : 0}deg)` }} /></div>
    <div className="lights">{[0, 1, 2].map((i) => <i key={i} className={i < hits ? 'on' : ''} />)}</div><button type="button" aria-label="Hold" data-testid="rev" className={`holdbtn ${hold ? 'in' : ''} ${g ? 'green' : ''}`} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); down() }} onPointerUp={up} onPointerCancel={up} /></div>
}
// ------------------------------------------------------------ steal the gear between chomps
function Shark({ done, say }: P) {
  const [open, setOpen] = useState(0), [pulls, setPulls] = useState(0), n = useRef(0), o = useRef(0)
  useEffect(() => { let raf = 0; const t0 = performance.now(); let was = false; const f = (now: number) => { raf = requestAnimationFrame(f); const t = ((now - t0) / 1000) % 3.1, k = t < 0.3 ? t / 0.3 : t < 1.95 ? 1 : t < 2.1 ? 1 - (t - 1.95) / 0.15 : 0; if (was && k === 0) playSfx('chomp'); was = k > 0; o.current = k; setOpen(k) }; raf = requestAnimationFrame(f); return () => cancelAnimationFrame(raf) }, [])
  const grab = () => { if (n.current >= 3) return; if (o.current > 0.5) { n.current++; setPulls(n.current); playSfx(n.current === 3 ? 'splash' : 'boing'); if (n.current === 3) done(); else say(n.current === 1 ? 'It moved! Again!' : 'Almost! One more!', 'hero') } else { playSfx('wrong'); say('Chomp! Wait for him to open wide.', 'hero') } }
  const bg = { backgroundImage: `url(${art('bg-shark-bay-dock.webp')})` }
  return <div className="mg-stage" onPointerDown={grab} data-testid="shark"><div className="jaws"><div className="jaw base" style={bg} /><div className="hide" /><div className="inside" style={{ opacity: open }} /><Img f="sprites/item-gear.webp" style={{ opacity: open > 0.15 || pulls === 3 ? 1 : 0, transform: `translate(-50%,-50%) translateX(${-pulls * 46}%) rotate(${pulls * -70}deg) scale(${pulls === 3 ? 1.6 : 1})`, zIndex: pulls === 3 ? 5 : 1 }} /><div className="jaw low" style={{ ...bg, transform: `rotate(${14 - open * 24}deg)` }} /><div className="jaw top" style={bg} /></div><span className={`cue ${open > 0.5 ? 'yes' : ''}`} /></div>
}
// ------------------------------------------------------------ gears that fit by size
function Gears({ done, say }: P) {
  const pegs = [{ x: 27, y: 44, s: 25 }, { x: 47.5, y: 62, s: 17 }, { x: 64.5, y: 40, s: 21 }], home: [number, number][] = [[89, 78], [89, 48], [89, 19]], order = [2, 0, 1], [on, setOn] = useState<number[]>([]), go = on.length === 3
  return <div className="mg-stage gearbox"><i className={`cog crank ${go ? 'spin' : ''}`} style={{ left: '7%', top: '66%', width: '15%' }}><Img f="sprites/item-gear.webp" /></i><i className={`cog crank ${go ? 'spin rev' : ''}`} style={{ left: '78%', top: '64%', width: '14%' }}><Img f="sprites/item-gear.webp" /></i>
    {pegs.map((p, i) => <span key={i} className={`peg ${on.includes(i) ? 'full' : ''}`} style={{ left: `${p.x}%`, top: `${p.y}%`, width: `${p.s}%` }} />)}
    {pegs.map((p, i) => <Drag key={i} to={[p.x, p.y]} home={home[order[i]]} size={p.s} locked={on.includes(i)} onHit={() => { const n = [...on, i]; setOn(n); playSfx('clank'); if (n.length === 3) { later(() => playSfx('power'), 0.2); later(done, 1.5) } else say(n.length === 1 ? 'Clunk! That fits!' : 'One more!') }}><div className={go ? `spin ${i % 2 ? '' : 'rev'}` : ''}><Img f="sprites/item-gear.webp" style={{ filter: ['none', 'hue-rotate(-22deg) saturate(1.2)', 'saturate(.25) brightness(1.15)'][i] }} /></div></Drag>)}</div>
}
// ------------------------------------------------------------ three-piece trophy jigsaw
function Cup({ done, say }: P) {
  const [on, setOn] = useState<number[]>([]), put = (i: number) => { const n = [...on, i]; setOn(n); playSfx('sparkle'); if (n.length === 3) later(done, 0.5); else say(n.length === 1 ? 'Click! Two more pieces!' : 'Click! One more!') }
  return <div className="mg-stage cupgame"><span className="ghost"><Img f="sprites/item-cup.webp" /></span>{([['cup1', [16, 62]], ['cup2', [84, 34]], ['cup3', [17, 26]]] as [string, [number, number]][]).map(([f, h], i) => <Drag key={f} to={[50, 50]} home={h} size={34} locked={on.includes(i)} onHit={() => put(i)}><Img f={`items/${f}.webp`} /></Drag>)}</div>
}
// ------------------------------------------------------------ pit crew says
function Pit({ done, say }: P) {
  const jobs = [['items/wheel.webp', 'Wheel!', 'clank', 'bolt'], ['items/fuel.webp', 'Gas!', 'splash', 'sparky'], ['items/sponge.webp', 'Wash!', 'squeak', 'ziggy'], ['sprites/item-wrench.webp', 'Fix!', 'ratchet', 'rex']] as const, song = useMemo(() => { const a: number[] = []; let last = -1; for (let i = 0; i < 4; i++) { let k = Math.floor(Math.random() * 4); if (k === last) k = (k + 1) % 4; a.push(k); last = k } return a }, []), [round, setRound] = useState(2), [lit, setLit] = useState(-1), [at, setAt] = useState(-1), live = useRef(true)
  const show = useCallback((n: number, pre = 0) => { setAt(-1); song.slice(0, n).forEach((k, i) => { later(() => { if (!live.current) return; setLit(k); playSfx(jobs[k][2]); void speak('narrator', jobs[k][1]) }, pre + 0.4 + i * 1.05); later(() => setLit(-1), pre + 1.05 + i * 1.05) }); later(() => { if (live.current) { setAt(0); playSfx('beep') } }, pre + 0.5 + n * 1.05) }, [song]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { live.current = true; show(2, 2.8); return () => { live.current = false } }, [show])
  const hit = (k: number) => { if (at < 0) return; setLit(k); playSfx(jobs[k][2]); later(() => setLit(-1), 0.3); if (k !== song[at]) { say('Oops! Watch again.'); show(round, 1.4); return } if (at + 1 < round) { setAt(at + 1); return } setAt(-1); if (round === 4) { later(done, 0.4); return } say(round === 2 ? 'Great! Now three!' : 'Wow! Now four!'); setRound(round + 1); show(round + 1, 1.5) }
  return <div className="mg-stage pit"><div className="lights">{[2, 3, 4].map((n) => <i key={n} className={round > n ? 'on' : ''} />)}</div><div className="jobs">{jobs.map(([f, n, , who], i) => <button type="button" key={n} aria-label={n} data-testid={`job-${i}`} className={`job ${lit === i ? 'lit' : ''} ${at >= 0 ? 'ready' : ''}`} onClick={() => hit(i)}><Img f={f} />{who !== 'rex' ? <Img className="face" f={`portrait-${who}.webp`} /> : <span className="face rexface" style={{ backgroundImage: `url(${art('sprites/char-robodino.webp')})` }} />}</button>)}</div></div>
}
const GAMES: Record<GameId, (p: P) => ReactNode> = { rummage: Rummage, wheel: Wheel, windup: WindUp, mix: Mix, rev: Rev, shark: Shark, gears: Gears, cup: Cup, pit: Pit }
