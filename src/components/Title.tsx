import { useState } from 'react'
import type { SlotSummary } from '../types'
import { assetUrl } from '../data/assets'
import { HeroFace } from '../stage/HeroView'
import { Icon } from './Icon'

const ACT = ['', 'The Missing Cup', 'The Turbo Trail', 'The Midnight Dino', 'Race Day', 'Champion!']
export function Title({ slots, muted, onPlay, onNew, onDelete, onMute }: { slots: SlotSummary[]; muted: boolean; onPlay: (n: number) => void; onNew: (n: number) => void; onDelete: (n: number) => void; onMute: () => void }) {
  const [sure, setSure] = useState<number | null>(null)
  return (
    <div className="title" data-testid="title-screen"><img className="cover" src={assetUrl('art/bg-title.webp')} alt="" /><div className="shade" />
      <h1><span>Monster Garage</span><b>The Missing Cup</b></h1>
      <div className="slots">{slots.map((s) => s.save ? (
        <div key={s.slot} className="slot"><button type="button" className="slot-go" data-testid={`continue-${s.slot}`} onClick={() => onPlay(s.slot)} aria-label={`Play as ${s.save.racer.name}`}><HeroFace racer={s.save.racer} className="slot-face" /><strong>{s.save.racer.name}</strong><em>{ACT[s.save.act]}</em><span className="pips">{[2, 3, 4, 5].map((a) => <i key={a} className={s.save!.act >= a ? 'on' : ''} />)}</span></button><button type="button" className="slot-x" aria-label={`Erase ${s.save.racer.name}`} data-testid={`delete-${s.slot}`} onClick={() => setSure(s.slot)}><Icon n="trash" /></button></div>
      ) : <button key={s.slot} type="button" className="slot empty" data-testid={`new-racer-${s.slot}`} onClick={() => onNew(s.slot)} aria-label="New racer"><span className="plus"><Icon n="plus" /></span><strong>New Racer</strong></button>)}</div>
      <button type="button" className="round corner" onClick={onMute} aria-label={muted ? 'Turn sound on' : 'Turn sound off'} data-testid="mute-toggle"><Icon n={muted ? 'mute' : 'sound'} /></button>
      {sure !== null && <div className="veil"><div className="panel ask-del"><p>Erase this racer for good?</p><div className="row"><button type="button" className="btn red" data-testid="confirm-delete" onClick={() => { onDelete(sure); setSure(null) }}>Erase</button><button type="button" className="btn" onClick={() => setSure(null)}>Keep</button></div></div></div>}
    </div>
  )
}
