import type { RacerAppearance, TalkieState } from '../types'
import { assetUrl } from '../data/rooms'
import { RacerPortrait } from '../render/RacerArt'

interface Props {
  talkie: TalkieState
  racer: RacerAppearance
  talking: boolean
  onChoice: (id: string) => void
  onClose: () => void
}

const PORTRAITS: Record<string, string> = {
  sparky: 'art/portrait-sparky.webp',
  bolt: 'art/portrait-bolt.webp',
  ziggy: 'art/portrait-ziggy.webp',
  viper: 'art/portrait-viper.webp',
  announcer: 'art/portrait-sparky.webp',
}

const CHOICE_GLYPH: Record<string, string> = {
  turbo: '🌀',
  helmet: '⛑️',
  trophy: '🏆',
  wrench: '🔧',
  car: '🏎️',
  star: '⭐',
  dino: '🦕',
  map: '🗺️',
}

export function TalkieDialog({ talkie, racer, talking, onChoice, onClose }: Props) {
  const portrait = PORTRAITS[talkie.speaker]
  return (
    <div className="talkie" data-testid="talkie">
      <div className="talkie-frame">
        {talkie.speaker === 'player' || talkie.speaker === 'narrator' || !portrait ? (
          <RacerPortrait racer={racer} size={180} talking={talking} showHelmet />
        ) : (
          <img className={`npc-portrait ${talking ? 'talking' : ''}`} src={assetUrl(portrait)} alt={talkie.speaker} />
        )}
        <p className="talkie-line">{talkie.line}</p>
      </div>
      {talkie.choices && talkie.choices.length > 0 && (
        <div className="talkie-choices" data-testid="talkie-choices">
          {talkie.choices.map((choice) => (
            <button
              key={choice.id}
              type="button"
              className="choice-btn"
              data-testid={`choice-${choice.id}`}
              aria-label={choice.spoken}
              onClick={() => onChoice(choice.id)}
            >
              {CHOICE_GLYPH[choice.icon]}
            </button>
          ))}
        </div>
      )}
      <button type="button" className="talkie-close" data-testid="talkie-close" onClick={onClose} aria-label="Close">
        ✖
      </button>
    </div>
  )
}
