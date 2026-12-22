import { useEffect, useRef, useState } from 'react'
import type { RacerAppearance } from '../types'
import { Painter, type Tex } from './gl'
import { poseFor, type Act } from './animate'
import { HAIR, RIGS } from './rigs'
import { paintHero } from './heroPaint'

const shots = new Map<string, Promise<string>>()
/** A painted head-and-shoulders portrait of the player's own racer. */
export function heroPortrait(r: RacerAppearance): Promise<string> {
  const k = JSON.stringify({ ...r, name: '' }); let v = shots.get(k)
  if (!v) { v = paintHero(r).then((a) => { const g = RIGS.hero, S = 260, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d')!, q = x.createRadialGradient(S / 2, S * 0.4, 10, S / 2, S / 2, S * 0.75); q.addColorStop(0, '#b8722c'); q.addColorStop(1, '#2a160a'); x.fillStyle = q; x.fillRect(0, 0, S, S); const [px, py, w] = g.portrait, k2 = S / w; const hs = HAIR[r.hairStyle] ?? HAIR.spiky; for (const l of [...hs.filter((q) => q === 'hairLong' || q === 'hairTail'), 'body', 'armDown', ...hs.filter((q) => q !== 'hairLong' && q !== 'hairTail'), 'scarf']) { const [ax, ay, W, H, x0, y0] = g.rects[l]; x.drawImage(a, ax, ay, W, H, (x0 - px + w / 2) * k2, (y0 - py + w / 2) * k2, W * k2, H * k2) } return c.toDataURL('image/webp', 0.9) }); shots.set(k, v) }
  return v
}
export function HeroFace({ racer, className }: { racer: RacerAppearance; className?: string }) { const [u, setU] = useState(''); useEffect(() => { let on = true; void heroPortrait(racer).then((v) => { if (on) setU(v) }); return () => { on = false } }, [racer]); return u ? <img className={className} src={u} alt={racer.name} /> : <span className={className} /> }

/** The hero, alive on a small canvas: used in the racer creator. */
export function HeroView({ racer, act }: { racer: RacerAppearance; act?: { name: Act; key: number } }) {
  const hair = useRef(racer.hairStyle), ref = useRef<HTMLCanvasElement>(null), st = useRef<{ p: Painter; tex: Tex | null; act: Act; at: number }>(null)
  useEffect(() => {
    const p = new Painter(ref.current!, false), s = (st.current = { p, tex: null as Tex | null, act: 'idle' as Act, at: 0 }); let raf = 0, last = performance.now(), t = 0
    const f = (n: number) => { raf = requestAnimationFrame(f); const dt = Math.min(0.05, (n - last) / 1000); last = n; t += dt; s.at += dt; if (s.at > 1.7) s.act = 'idle'; const c = ref.current; if (!c || !s.tex) return; const w = c.clientWidth || 300, h = c.clientHeight || 400; p.resize(w, h, Math.min(devicePixelRatio || 1, 2)); const g = RIGS.hero, vh = g.tall * 1.16, vw = (vh * w) / h; p.view(-vw / 2, -vh * 0.93, vw, vh); p.clear(); p.soft(0, -4, 190, 36, [0, 0, 0, 0.55]); p.puppet(g, s.tex, poseFor('hero', { act: s.act, at: s.at, talking: false, turn: 0.1, seed: 0.4, stride: 0, hair: hair.current }, t), { x: 0, y: 0, scale: 1 }) }
    raf = requestAnimationFrame(f); return () => { cancelAnimationFrame(raf); p.dispose() }
  }, [])
  useEffect(() => { let on = true; void paintHero(racer).then((c) => { const s = st.current; if (on && s) { s.tex = s.p.texture(c); hair.current = racer.hairStyle } }); return () => { on = false } }, [racer])
  useEffect(() => { const s = st.current; if (s && act) { s.act = act.name; s.at = 0 } }, [act])
  return <canvas ref={ref} className="hero-view" />
}
