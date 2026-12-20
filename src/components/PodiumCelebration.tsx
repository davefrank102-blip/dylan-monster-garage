import type { GameSave } from '../types'
import { assetUrl } from '../data/rooms'
import { RacerPortrait } from '../render/RacerArt'
import { PainterlyRacer } from '../render/PainterlyRacer'
import { SuperCar } from '../render/CarArt'
import { spriteUrl } from '../data/sprites'

interface Props {
  save: GameSave
  onDone: () => void
}

export function PodiumCelebration({ save, onDone }: Props) {
  return (
    <div className="podium" data-testid="podium">
      <img className="room-bg" src={assetUrl('art/bg-championship-podium.webp')} alt="Championship podium" />
      <div className="confetti" aria-hidden="true">
        {Array.from({ length: 24 }).map((_, i) => (
          <span key={i} style={{ left: `${(i * 17) % 100}%`, animationDelay: `${(i % 8) * 0.2}s` }} />
        ))}
      </div>
      <div className="podium-hero">
        <RacerPortrait racer={save.racer} size={160} showHelmet />
        <div className="painted-actor">
          <span className="contact-shadow" />
          <PainterlyRacer racer={save.racer} height={190} />
        </div>
        <img className="podium-cup" src={spriteUrl('item-cup.webp')} alt="Championship Cup" />
        <SuperCar car={save.car} upgrades={save.upgrades} width={240} />
        <h2 data-testid="champion-line">{save.racer.name}, Champion Racer!</h2>
        <button type="button" className="big-btn" data-testid="podium-done" onClick={onDone}>
          Celebrate!
        </button>
      </div>
    </div>
  )
}
