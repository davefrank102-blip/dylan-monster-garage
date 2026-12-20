import type { ItemId, Verb } from '../types'
import { ITEM_LABELS } from '../data/rooms'
import { ITEM_SPRITES, VERB_SPRITES, spriteUrl } from '../data/sprites'
import { MuteIcon } from './AudioIcons'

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
        <img src={spriteUrl(VERB_SPRITES.look)} alt="" />
      </button>
      <button type="button" className={`verb ${verb === 'talk' ? 'on' : ''}`} data-testid="verb-talk" onClick={() => onVerb('talk')} aria-label="Talk">
        <img src={spriteUrl(VERB_SPRITES.talk)} alt="" />
      </button>
      <button type="button" className={`verb ${verb === 'grab' ? 'on' : ''}`} data-testid="verb-grab" onClick={() => onVerb('grab')} aria-label="Grab">
        <img src={spriteUrl(VERB_SPRITES.grab)} alt="" />
      </button>
      <button type="button" className={`verb ${verb === 'use' ? 'on' : ''}`} data-testid="verb-use" onClick={() => onVerb('use')} aria-label="Use">
        <img src={spriteUrl(VERB_SPRITES.use)} alt="" />
      </button>
      <button type="button" className="verb" data-testid="verb-repeat" onClick={onRepeat} aria-label="Repeat">
        <img src={spriteUrl(VERB_SPRITES.repeat)} alt="" />
      </button>
      <button type="button" className="verb" data-testid="verb-car" onClick={onCustomizer} aria-label="Supercar customizer">
        <img src={spriteUrl(VERB_SPRITES.customizer)} alt="" />
      </button>
      <button type="button" className="verb" data-testid="verb-save" onClick={onSave} aria-label="Save game">
        <img src={spriteUrl(VERB_SPRITES.save)} alt="" />
      </button>
      <button type="button" className={`verb ${muted ? 'muted' : ''}`} data-testid="verb-mute" onClick={onMute} aria-label="Mute">
        <MuteIcon muted={muted} />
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
              {item ? <img src={spriteUrl(ITEM_SPRITES[item])} alt="" /> : ''}
            </button>
          )
        })}
      </div>
    </div>
  )
}
