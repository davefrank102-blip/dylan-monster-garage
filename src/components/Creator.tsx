import { useState } from 'react'
import type { RacerAppearance } from '../types'
import { DYLAN_PRESET, HAIR_COLORS, HAIR_STYLES, HELMET_COLORS, JACKET_COLORS, SKIN_TONES, VISOR_COLORS } from '../game/defaults'
import { HeroFace, HeroView } from '../stage/HeroView'
import type { Act } from '../stage/animate'
import { assetUrl } from '../data/assets'

export function Creator({ initial, editing, onSay, onDone, onBack }: { initial: RacerAppearance; editing: boolean; onSay: (t: string) => void; onDone: (r: RacerAppearance) => void; onBack: () => void }) {
  const [r, setR] = useState(initial), [act, setAct] = useState<{ name: Act; key: number }>({ name: 'wave', key: 0 })
  const put = (p: Partial<RacerAppearance>, say: string) => { setR({ ...r, ...p }); setAct({ name: (['cheer', 'giggle', 'dance', 'wave'] as Act[])[(act.key + 1) % 4], key: act.key + 1 }); onSay(say) }
  const row = <T extends string>(label: string, list: { id: T; label: string; color: string }[], v: T, k: keyof RacerAppearance) => <div className="pick" role="group" aria-label={label}><span className="pick-l">{label}</span><div className="dots">{list.map((c) => <button key={c.id} type="button" data-testid={`${k}-${c.id}`} className={`dot ${v === c.id ? 'on' : ''}`} style={{ background: c.id === 'rainbow' ? 'linear-gradient(135deg,#ff4d6d,#ffd21f,#35c84a,#3a8bff,#a23ae0)' : c.color }} aria-label={c.label} onClick={() => put({ [k]: c.id } as Partial<RacerAppearance>, c.label)} />)}</div></div>
  return (
    <div className="creator" data-testid="creator" style={{ backgroundImage: `url(${assetUrl('art/bg-champions-hall.webp')})` }}>
      <div className="creator-stage"><HeroView racer={r} act={act} /></div>
      <div className="panel creator-form">
        <label className="name"><span className="pick-l">Name</span><input value={r.name} maxLength={18} data-testid="racer-name" onChange={(e) => setR({ ...r, name: e.target.value })} /></label>
        {!editing && <button type="button" className="btn small" data-testid="dylan-preset" onClick={() => { setR(DYLAN_PRESET); setAct({ name: 'cheer', key: act.key + 1 }); onSay('Dylan Frank!') }}>Dylan Frank</button>}
        <div className="pick" role="group" aria-label="Hairstyle"><span className="pick-l">Style</span><div className="dots">{HAIR_STYLES.map((h) => <button key={h.id} type="button" data-testid={`hair-${h.id}`} className={`tile face-t ${r.hairStyle === h.id ? 'on' : ''}`} aria-label={h.label} onClick={() => put({ hairStyle: h.id }, h.label)}><HeroFace racer={{ ...r, hairStyle: h.id }} /></button>)}</div></div>
        {row('Hair', HAIR_COLORS, r.hairColor, 'hairColor')}{row('Skin', SKIN_TONES, r.skin, 'skin')}{row('Race suit', JACKET_COLORS, r.jacketColor, 'jacketColor')}{row('Helmet', HELMET_COLORS, r.helmetColor, 'helmetColor')}{row('Visor', VISOR_COLORS, r.visorColor, 'visorColor')}
        <div className="row end"><button type="button" className="btn ghost" onClick={onBack}>Back</button><button type="button" className="btn big go" data-testid="creator-done" onClick={() => onDone({ ...r, name: r.name.trim() || 'Racer' })}>{editing ? 'Done' : 'Let\'s go!'}</button></div>
      </div>
    </div>
  )
}
