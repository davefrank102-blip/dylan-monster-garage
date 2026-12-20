import { useState } from 'react'
import type { SlotSummary } from '../types'
import { assetUrl } from '../data/rooms'
import { chapterLabel } from '../game/adventure'
import { RacerPortrait } from '../render/RacerArt'
import { SuperCar } from '../render/CarArt'
import { spriteUrl } from '../data/sprites'

interface Props {
  slots: SlotSummary[]
  muted: boolean
  onContinue: (slot: number) => void
  onNew: (slot: number) => void
  onDelete: (slot: number) => void
  onToggleMute: () => void
}

export function TitleScreen({ slots, muted, onContinue, onNew, onDelete, onToggleMute }: Props) {
  const [confirm, setConfirm] = useState<number | null>(null)

  return (
    <div className="title-screen" data-testid="title-screen">
      <img className="title-bg" src={assetUrl('art/bg-title.webp')} alt="Monster Garage at sunset" />
      <div className="title-overlay">
        <h1 className="game-title">Monster Garage Championship Cup</h1>
        <p className="game-subtitle">A Sierra-style adventure and arcade racing cup</p>
        <div className="slot-grid">
          {slots.map((slot) => (
            <div key={slot.slot} className="slot-card" data-testid={`slot-${slot.slot}`}>
              <div className="slot-index">Slot {slot.slot + 1}</div>
              {slot.empty || !slot.save ? (
                <>
                  <div className="empty-racer">Empty garage</div>
                  <button
                    type="button"
                    className="big-btn"
                    data-testid={`new-racer-${slot.slot}`}
                    onClick={() => onNew(slot.slot)}
                  >
                    New Racer
                  </button>
                </>
              ) : (
                <>
                  <RacerPortrait racer={slot.save.racer} size={92} />
                  <div className="slot-name">{slot.save.racer.name}</div>
                  <SuperCar car={slot.save.car} width={140} />
                  <div className="slot-meta">
                    {chapterLabel(slot.save.chapter)} · Trophies {slot.save.trophyPieces}/3
                  </div>
                  <div className="slot-actions">
                    <button
                      type="button"
                      className="big-btn"
                      data-testid={`continue-${slot.slot}`}
                      onClick={() => onContinue(slot.slot)}
                    >
                      Continue
                    </button>
                    <button
                      type="button"
                      className="big-btn danger"
                      data-testid={`delete-${slot.slot}`}
                      onClick={() => setConfirm(slot.slot)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </div>
          ))}
        </div>
        <button type="button" className="mute-btn verb" data-testid="mute-toggle" onClick={onToggleMute} aria-label={muted ? 'Sound off' : 'Sound on'}>
          <img src={spriteUrl('icon-speaker.webp')} alt="" />
        </button>
      </div>
      {confirm != null && (
        <div className="modal" data-testid="delete-confirm">
          <div className="modal-card">
            <p>Delete this racer?</p>
            <div className="slot-actions">
              <button
                type="button"
                className="big-btn danger"
                data-testid="confirm-delete"
                onClick={() => {
                  onDelete(confirm)
                  setConfirm(null)
                }}
              >
                Yes, delete
              </button>
              <button type="button" className="big-btn" onClick={() => setConfirm(null)}>
                Keep
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
