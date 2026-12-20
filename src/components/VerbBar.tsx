import type { ItemId, Verb } from '../types'
import { ITEM_LABELS } from '../data/rooms'

interface Props {
  verb: Verb
  inventory: ItemId[]
  selectedItem: ItemId | null
  muted: boolean
  onVerb: (verb: Verb) => void
  onItem: (item: ItemId) => void
  onRepeat: () => void
  onCustomizer: () => void
  onSave: () => void
  onMute: () => void
}

function Icon({ children }: { children: string }) {
  return <span className="verb-icon">{children}</span>
}

export function VerbBar({
  verb,
  inventory,
  selectedItem,
  muted,
  onVerb,
  onItem,
  onRepeat,
  onCustomizer,
  onSave,
  onMute,
}: Props) {
  return (
    <div className="verb-bar" data-testid="verb-bar">
      <button type="button" className={`verb ${verb === 'look' ? 'on' : ''}`} data-testid="verb-look" onClick={() => onVerb('look')} aria-label="Look">
        <Icon>👁️</Icon>
      </button>
      <button type="button" className={`verb ${verb === 'talk' ? 'on' : ''}`} data-testid="verb-talk" onClick={() => onVerb('talk')} aria-label="Talk">
        <Icon>💬</Icon>
      </button>
      <button type="button" className={`verb ${verb === 'grab' ? 'on' : ''}`} data-testid="verb-grab" onClick={() => onVerb('grab')} aria-label="Grab">
        <Icon>✋</Icon>
      </button>
      <button type="button" className={`verb ${verb === 'use' ? 'on' : ''}`} data-testid="verb-use" onClick={() => onVerb('use')} aria-label="Use">
        <Icon>🔧</Icon>
      </button>
      <button type="button" className="verb" data-testid="verb-repeat" onClick={onRepeat} aria-label="Repeat">
        <Icon>🔈</Icon>
      </button>
      <button type="button" className="verb" data-testid="verb-car" onClick={onCustomizer} aria-label="Supercar customizer">
        <Icon>🏎️</Icon>
      </button>
      <button type="button" className="verb" data-testid="verb-save" onClick={onSave} aria-label="Save game">
        <Icon>💾</Icon>
      </button>
      <button type="button" className="verb" data-testid="verb-mute" onClick={onMute} aria-label="Mute">
        <Icon>{muted ? '🔇' : '🔊'}</Icon>
      </button>
      <div className="inventory" data-testid="inventory">
        {Array.from({ length: 6 }).map((_, i) => {
          const item = inventory[i]
          return (
            <button
              key={item ?? `empty-${i}`}
              type="button"
              className={`inv-slot ${item && selectedItem === item ? 'on' : ''}`}
              data-testid={item ? `item-${item}` : `empty-slot-${i}`}
              disabled={!item}
              onClick={() => item && onItem(item)}
              aria-label={item ? ITEM_LABELS[item] : 'empty slot'}
            >
              {item ? itemGlyph(item) : ''}
            </button>
          )
        })}
      </div>
    </div>
  )
}

function itemGlyph(item: ItemId): string {
  switch (item) {
    case 'wrench':
      return '🔧'
    case 'horn':
      return '📯'
    case 'windupKey':
    case 'trackKey':
      return '🔑'
    case 'turboCharger':
      return '🌀'
    case 'goldenGear':
      return '⚙️'
    case 'shortcutMap':
      return '🗺️'
    case 'trophy1':
    case 'trophy2':
    case 'trophy3':
    case 'championshipCup':
      return '🏆'
    default:
      return '🔩'
  }
}
