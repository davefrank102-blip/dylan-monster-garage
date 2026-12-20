import { useState } from 'react'
import { spriteUrl } from '../data/sprites'

interface Props {
  kind: 'bolts' | 'trophy'
  onSpeak: (text: string) => void
  onComplete: () => void
  onClose: () => void
}

const BOLTS = [
  { id: 'red', color: '#e23b2f', label: 'Red bolt' },
  { id: 'blue', color: '#1f6bff', label: 'Blue bolt' },
  { id: 'yellow', color: '#ffd21f', label: 'Yellow bolt' },
]

export function PuzzleOverlay({ kind, onSpeak, onComplete, onClose }: Props) {
  const [picked, setPicked] = useState<string | null>(null)
  const [filled, setFilled] = useState<string[]>([])
  const [snapped, setSnapped] = useState<number[]>([])

  if (kind === 'trophy') {
    return (
      <div className="puzzle" data-testid="puzzle-trophy">
        <h2>Snap the Championship Cup!</h2>
        <div className="trophy-row">
          {[1, 2, 3].map((n) => (
            <button
              key={n}
              type="button"
              className={`trophy-piece ${snapped.includes(n) ? 'on' : ''}`}
              data-testid={`trophy-piece-${n}`}
              onClick={() => {
                onSpeak(`Trophy piece ${n}!`)
                const next = snapped.includes(n) ? snapped : [...snapped, n]
                setSnapped(next)
                if (next.length === 3) onComplete()
              }}
            >
              <img src={spriteUrl('item-trophy-piece.webp')} alt={`Trophy piece ${n}`} />
            </button>
          ))}
        </div>
        {snapped.length === 3 && <img className="cup-complete" src={spriteUrl('item-cup.webp')} alt="Championship Cup" />}
        <button type="button" className="big-btn" onClick={onClose}>
          Back
        </button>
      </div>
    )
  }

  return (
    <div className="puzzle" data-testid="puzzle-bolts">
      <h2>Match the colorful bolts!</h2>
      <div className="bolt-row">
        {BOLTS.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`bolt ${picked === b.id ? 'on' : ''}`}
            style={{ background: `radial-gradient(circle at 30% 30%, #fff8, ${b.color})` }}
            data-testid={`bolt-${b.id}`}
            disabled={filled.includes(b.id)}
            onClick={() => {
              setPicked(b.id)
              onSpeak(b.label)
            }}
          />
        ))}
      </div>
      <div className="bolt-row">
        {BOLTS.map((b) => (
          <button
            key={b.id}
            type="button"
            className={`socket ${filled.includes(b.id) ? 'on' : ''}`}
            style={{ borderColor: b.color }}
            data-testid={`socket-${b.id}`}
            onClick={() => {
              if (!picked) {
                onSpeak('Pick a bolt first!')
                return
              }
              if (picked === b.id) {
                const next = [...filled, b.id]
                setFilled(next)
                setPicked(null)
                onSpeak('Match!')
                if (next.length === 3) onComplete()
              } else {
                onSpeak('Try the same color!')
                setPicked(null)
              }
            }}
          >
            {filled.includes(b.id) ? '●' : '○'}
          </button>
        ))}
      </div>
      <button type="button" className="big-btn" onClick={onClose}>
        Back
      </button>
    </div>
  )
}
