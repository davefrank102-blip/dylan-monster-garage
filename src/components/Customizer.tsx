import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { CarCustomization, RacerAppearance } from '../types'
import { BODY_COLORS, PATTERNS, RACE_NUMBERS, SPOILERS, WHEELS, wheelHex } from '../game/defaults'
import { startShowroom, type ShowroomHandle } from '../three/showroom'
import { paintLivery } from '../three/car'
import { bodyColorHex } from '../game/defaults'
import { assetUrl } from '../data/assets'
import { playSfx } from '../audio/audio'

const thumbs = new Map<string, string>()
function thumb(pattern: CarCustomization['pattern'], color: string): string { const k = pattern + color; let v = thumbs.get(k); if (!v) { const a = paintLivery({ color, pattern, number: '' }), c = document.createElement('canvas'); c.width = 132; c.height = 76; c.getContext('2d')?.drawImage(a, 0, 150, 1024, 590, 0, 0, 132, 76); v = c.toDataURL(); thumbs.set(k, v) } return v }
export function Customizer({ car, racer, onSay, onChange, onDone }: { car: CarCustomization; racer: RacerAppearance; onSay: (t: string) => void; onChange: (c: CarCustomization) => void; onDone: () => void }) {
  const [c, setC] = useState(car), ref = useRef<HTMLCanvasElement>(null), h = useRef<ShowroomHandle>(null)
  useEffect(() => { try { const s = startShowroom(ref.current!, car, racer); h.current = s; return () => s.stop() } catch { return undefined /* no 3D on this device: the swatches still work */ } }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const put = (p: Partial<CarCustomization>, say: string) => { const n = { ...c, ...p }; setC(n); h.current?.setCar(n); onChange(n); playSfx('spoiler' in p || 'wheels' in p ? 'ratchet' : 'splash'); onSay(say) }
  const Row = ({ l, children }: { l: string; children: ReactNode }) => <div className="pick" role="group" aria-label={l}><span className="pick-l">{l}</span><div className="dots">{children}</div></div>
  return (
    <div className="custom" data-testid="customizer" style={{ backgroundImage: `url(${assetUrl('art/bg-paint-turbo-bay.webp')})` }}>
      <div className="custom-car"><canvas ref={ref} data-testid="showroom-canvas" /></div>
      <div className="panel custom-form">
        <Row l="Paint">{BODY_COLORS.map((b) => <button key={b.id} type="button" data-testid={`body-${b.id}`} className={`dot ${c.bodyColor === b.id ? 'on' : ''}`} style={{ background: b.color }} aria-label={b.label} onClick={() => put({ bodyColor: b.id }, b.label)} />)}</Row>
        <Row l="Style">{PATTERNS.map((p) => <button key={p.id} type="button" data-testid={`pattern-${p.id}`} className={`tile ${c.pattern === p.id ? 'on' : ''}`} aria-label={p.label} onClick={() => put({ pattern: p.id }, p.label)}><img src={thumb(p.id, bodyColorHex(c.bodyColor))} alt="" /></button>)}</Row>
        <Row l="Number">{RACE_NUMBERS.map((n) => <button key={n} type="button" className={`tile num ${c.number === n ? 'on' : ''}`} aria-label={`Number ${n}`} onClick={() => put({ number: n }, `Number ${n}!`)}>{n}</button>)}</Row>
        <Row l="Wheels">{WHEELS.map((w) => <button key={w.id} type="button" data-testid={`wheels-${w.id}`} className={`dot tyre ${c.wheels === w.id ? 'on' : ''}`} style={{ borderColor: '#17120e', background: `radial-gradient(circle,#17120e 16%,${wheelHex(w.id)} 18% 52%,#17120e 54%)` }} aria-label={w.label} onClick={() => put({ wheels: w.id }, w.label)} />)}</Row>
        <Row l="Wing">{SPOILERS.map((s) => <button key={s.id} type="button" data-testid={`spoiler-${s.id}`} className={`tile wing ${c.spoiler === s.id ? 'on' : ''}`} aria-label={s.label} onClick={() => put({ spoiler: s.id }, s.label)}><svg viewBox="0 0 60 34" aria-hidden="true"><path d="M4 30Q10 20 26 19L52 19Q57 20 57 30Z" fill="#c9b79a" />{s.id === 'lip' && <path d="M43 18l13-4v4z" fill="#ff7a18" />}{s.id === 'gt' && <path d="M38 6h20v4H38zM44 10h3v9h-3zM52 10h3v9h-3z" fill="#ff7a18" />}{s.id === 'rocket' && <path d="M40 19L54 2l4 17z" fill="#ff7a18" />}{s.id === 'hyper' && <path d="M34 2h25v4H34zM38 9h19v3H38zM43 6h3v13h-3zM52 6h3v13h-3z" fill="#39ff14" />}</svg></button>)}</Row>
        <button type="button" className="btn big go wide" data-testid="customizer-done" onClick={onDone}>Done!</button>
      </div>
    </div>
  )
}
