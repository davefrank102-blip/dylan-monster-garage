import { useState } from 'react'
import type { RacerAppearance } from '../types'
import {
  DYLAN_PRESET,
  HAIR_COLORS,
  HAIR_STYLES,
  HELMET_COLORS,
  JACKET_COLORS,
  SKIN_TONES,
  VISOR_COLORS,
} from '../game/defaults'
import { RacerPortrait } from '../render/RacerArt'
import { PainterlyRacer } from '../render/PainterlyRacer'

interface Props {
  initial: RacerAppearance
  onSpeak: (text: string) => void
  onDone: (racer: RacerAppearance) => void
  onCancel: () => void
}

export function RacerCreator({ initial, onSpeak, onDone, onCancel }: Props) {
  const [racer, setRacer] = useState<RacerAppearance>(initial)

  const patch = (partial: Partial<RacerAppearance>, spoken: string) => {
    setRacer((prev) => ({ ...prev, ...partial }))
    onSpeak(spoken)
  }

  return (
    <div className="creator" data-testid="racer-creator">
      <div className="creator-preview">
        <RacerPortrait racer={racer} size={200} showHelmet />
        <PainterlyRacer racer={racer} height={210} />
        <div className="preview-name">{racer.name || 'Racer'}</div>
      </div>
      <div className="creator-form">
        <label className="name-row">
          <span>Racer name</span>
          <input
            data-testid="racer-name"
            value={racer.name}
            maxLength={24}
            onChange={(e) => setRacer((prev) => ({ ...prev, name: e.target.value }))}
          />
        </label>
        <button
          type="button"
          className="big-btn"
          data-testid="dylan-preset"
          onClick={() => {
            setRacer({ ...DYLAN_PRESET })
            onSpeak('Dylan Frank is ready to race!')
          }}
        >
          Dylan Frank
        </button>

        <div className="swatch-group">
          <div>Skin tone</div>
          <div className="swatches">
            {SKIN_TONES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`swatch ${racer.skin === s.id ? 'on' : ''}`}
                style={{ background: s.color }}
                data-testid={`skin-${s.id}`}
                aria-label={s.label}
                onClick={() => patch({ skin: s.id }, s.label)}
              />
            ))}
          </div>
        </div>

        <div className="swatch-group">
          <div>Hair style</div>
          <div className="chip-row">
            {HAIR_STYLES.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`chip ${racer.hairStyle === s.id ? 'on' : ''}`}
                data-testid={`hair-${s.id}`}
                onClick={() => patch({ hairStyle: s.id }, s.label)}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>

        <div className="swatch-group">
          <div>Hair color</div>
          <div className="swatches">
            {HAIR_COLORS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`swatch ${racer.hairColor === s.id ? 'on' : ''}`}
                style={{ background: s.color }}
                aria-label={s.label}
                onClick={() => patch({ hairColor: s.id }, s.label)}
              />
            ))}
          </div>
        </div>

        <div className="swatch-group">
          <div>Racing jacket</div>
          <div className="swatches">
            {JACKET_COLORS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`swatch ${racer.jacketColor === s.id ? 'on' : ''}`}
                style={{ background: s.color }}
                aria-label={s.label}
                onClick={() => patch({ jacketColor: s.id }, s.label)}
              />
            ))}
          </div>
        </div>

        <div className="swatch-group">
          <div>Helmet and visor</div>
          <div className="swatches">
            {HELMET_COLORS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`swatch ${racer.helmetColor === s.id ? 'on' : ''}`}
                style={{ background: s.color }}
                aria-label={s.label}
                onClick={() => patch({ helmetColor: s.id }, s.label)}
              />
            ))}
          </div>
          <div className="swatches">
            {VISOR_COLORS.map((s) => (
              <button
                key={s.id}
                type="button"
                className={`swatch ${racer.visorColor === s.id ? 'on' : ''}`}
                style={{ background: s.color }}
                aria-label={s.label}
                onClick={() => patch({ visorColor: s.id }, s.label)}
              />
            ))}
          </div>
        </div>

        <div className="slot-actions">
          <button
            type="button"
            className="big-btn"
            data-testid="creator-done"
            onClick={() => onDone({ ...racer, name: racer.name.trim() || 'Racer' })}
          >
            Let&apos;s race!
          </button>
          <button type="button" className="big-btn" onClick={onCancel}>
            Back
          </button>
        </div>
      </div>
    </div>
  )
}
