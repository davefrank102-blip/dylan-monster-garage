import { useState } from 'react'
import type { CarCustomization } from '../types'
import { BODY_COLORS, PATTERNS, RACE_NUMBERS, SPOILERS, WHEELS } from '../game/defaults'
import { CarShowroom } from './CarShowroom'
import { liveryKey } from '../three/livery'

interface Props {
  car: CarCustomization
  onSpeak: (text: string) => void
  onChange: (car: CarCustomization) => void
  onClose: () => void
}

export function Customizer({ car, onSpeak, onChange, onClose }: Props) {
  const [draft, setDraft] = useState(car)
  const [customNumber, setCustomNumber] = useState(car.number)

  const update = (partial: Partial<CarCustomization>, spoken: string) => {
    const next = { ...draft, ...partial }
    setDraft(next)
    onChange(next)
    onSpeak(spoken)
  }

  return (
    <div className="customizer" data-testid="customizer">
      <div className="customizer-preview">
        <CarShowroom car={draft} burstKey={liveryKey(draft)} />
        <p className="showroom-hint">Drag to spin your supercar</p>
      </div>
      <div className="customizer-panel">
        <h2>Supercar Customizer</h2>
        <div className="swatch-group">
          <div>Body color</div>
          <div className="swatches">
            {BODY_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`swatch ${draft.bodyColor === c.id ? 'on' : ''}`}
                style={{ background: c.color }}
                data-testid={`body-${c.id}`}
                aria-label={c.label}
                onClick={() => update({ bodyColor: c.id }, c.label)}
              />
            ))}
          </div>
        </div>
        <div className="swatch-group">
          <div>Flames and patterns</div>
          <div className="chip-row">
            {PATTERNS.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`chip ${draft.pattern === p.id ? 'on' : ''}`}
                data-testid={`pattern-${p.id}`}
                onClick={() => update({ pattern: p.id }, p.label)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>
        <div className="swatch-group">
          <div>Racing number</div>
          <div className="chip-row">
            {RACE_NUMBERS.map((n) => (
              <button
                key={n}
                type="button"
                className={`chip ${draft.number === n ? 'on' : ''}`}
                data-testid={`number-${n}`}
                onClick={() => {
                  setCustomNumber(n)
                  update({ number: n }, `Number ${n}`)
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <label className="name-row">
            Custom 1-2 digits
            <input
              data-testid="custom-number"
              value={customNumber}
              maxLength={2}
              inputMode="numeric"
              onChange={(e) => {
                const value = e.target.value.replace(/\D/g, '').slice(0, 2)
                setCustomNumber(value)
                if (value) update({ number: value }, `Number ${value}`)
              }}
            />
          </label>
        </div>
        <div className="swatch-group">
          <div>Spoilers</div>
          <div className="chip-row">
            {SPOILERS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip ${draft.spoiler === s.id ? 'on' : ''}`}
                data-testid={`spoiler-${s.id}`}
                onClick={() => update({ spoiler: s.id }, s.label)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div className="swatch-group">
          <div>Wheels</div>
          <div className="chip-row">
            {WHEELS.map((w) => (
              <button
                key={w.id}
                type="button"
                className={`chip ${draft.wheels === w.id ? 'on' : ''}`}
                data-testid={`wheels-${w.id}`}
                onClick={() => update({ wheels: w.id }, w.label)}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>
        <button type="button" className="big-btn" data-testid="customizer-done" onClick={onClose}>
          Back to the garage
        </button>
      </div>
    </div>
  )
}
