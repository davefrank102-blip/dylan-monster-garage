import { useMemo } from 'react'
import type { GameSave, Verb } from '../types'
import { ROOM_ACTORS, ROOM_BACKGROUNDS, ROOM_TITLES, assetUrl, hotspotsFor } from '../data/rooms'
import { CHAR_SPRITES, HOTSPOT_PROPS, spriteUrl } from '../data/sprites'
import { PainterlyRacer } from '../render/PainterlyRacer'

interface Props {
  save: GameSave
  verb: Verb
  highlight: string | null
  pickup: string | null
  onHotspot: (id: string) => void
}

function actorStyle(x: number, feetY: number, height: number) {
  return {
    left: `${x}%`,
    bottom: `${100 - feetY}%`,
    height: `${height}%`,
  }
}

function Actor({
  src,
  alt,
  x,
  feetY,
  height,
  hint,
  extraClass,
}: {
  src: string
  alt: string
  x: number
  feetY: number
  height: number
  hint?: boolean
  extraClass?: string
}) {
  return (
    <div
      className={`actor painted-actor ${hint ? 'hint-glow' : ''} ${extraClass ?? ''}`}
      style={actorStyle(x, feetY, height)}
    >
      <span className="contact-shadow" />
      <img src={src} alt={alt} />
    </div>
  )
}

export function AdventureScene({ save, verb, highlight, pickup, onHotspot }: Props) {
  const spots = useMemo(() => hotspotsFor(save.room), [save.room])
  const actors = ROOM_ACTORS[save.room]
  const showWrench = save.room === 'locker' && !save.flags.foundWrench
  const showHorn = save.room === 'garage' && !save.flags.foundHorn
  const showWindup = save.room === 'locker' && !save.flags.foundWindup && !save.flags.wokeDino
  const showTurbo = save.room === 'dyno' && save.flags.matchedBolts && !save.flags.foundTurbo
  const showGear = save.room === 'sharkBay' && !save.flags.foundGear
  const showMap = save.room === 'sharkBay' && save.flags.fixedGear && !save.flags.foundMap
  const showKey = save.room === 'garage' && save.flags.wokeDino && !save.flags.gotTrackKey
  const showPieces = save.room === 'hall' && !save.flags.assembledCup
  const showTrophy = save.room === 'podium'

  return (
    <div className="adventure" data-testid="adventure-scene" data-room={save.room}>
      <img className="room-bg" src={assetUrl(ROOM_BACKGROUNDS[save.room])} alt={ROOM_TITLES[save.room]} />
      <div className="chapter-chip" data-testid="chapter-chip">
        Chapter {save.chapter} · {ROOM_TITLES[save.room]}
      </div>
      {actors.map((actor) => {
        if (actor.sprite === 'dino') return null
        if (actor.sprite === 'player') {
          return (
            <div
              key={actor.id}
              className={`actor player-actor painted-actor ${highlight === actor.id ? 'hint-glow' : ''}`}
              style={actorStyle(actor.x, actor.feetY, actor.height)}
            >
              <span className="contact-shadow" />
              <PainterlyRacer racer={save.racer} height={230} />
            </div>
          )
        }
        return (
          <Actor
            key={actor.id}
            src={spriteUrl(CHAR_SPRITES[actor.sprite as Exclude<typeof actor.sprite, 'player' | 'dino'>])}
            alt={actor.sprite}
            x={actor.x}
            feetY={actor.feetY}
            height={actor.height}
            hint={highlight === actor.id}
          />
        )
      })}
      {showWrench && (
        <div className={`prop-sprite wrench-prop ${highlight === 'wrench' ? 'hint-glow' : ''}`} style={{ left: '34%', top: '70%', height: '11%' }}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.wrench)} alt="Wrench" />
        </div>
      )}
      {showHorn && (
        <div className={`prop-sprite horn-prop ${highlight === 'horn' ? 'hint-glow' : ''}`} style={{ left: '8%', top: '24%', height: '10%' }}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.horn)} alt="Horn" />
        </div>
      )}
      {showWindup && (
        <div className={`prop-sprite windup-prop ${highlight === 'windup' ? 'hint-glow' : ''}`} style={{ left: '63%', top: '46%', height: '9%' }}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.windup)} alt="Wind-up key" />
        </div>
      )}
      {showKey && (
        <div className={`prop-sprite key-prop ${highlight === 'gate' ? 'hint-glow' : ''}`} style={{ left: '88%', top: '40%', height: '10%' }}>
          <img src={spriteUrl(HOTSPOT_PROPS.gate)} alt="Track key" />
        </div>
      )}
      {showTurbo && (
        <div className={`prop-sprite turbo-prop ${highlight === 'turbo' ? 'hint-glow' : ''}`} style={{ left: '30%', top: '64%', height: '11%' }}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.turbo)} alt="Turbo" />
        </div>
      )}
      {showGear && (
        <div className={`prop-sprite gear-prop ${highlight === 'gear' ? 'hint-glow' : ''}`} style={{ left: '35%', top: '64%', height: '11%' }}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.gear)} alt="Golden gear" />
        </div>
      )}
      {showMap && (
        <div className={`prop-sprite map-prop ${highlight === 'map' ? 'hint-glow' : ''}`} style={{ left: '62%', top: '64%', height: '10%' }}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.map)} alt="Shortcut map" />
        </div>
      )}
      {showPieces && (
        <>
          <div className={`prop-sprite ${highlight === 'pieces' ? 'hint-glow' : ''}`} style={{ left: '40%', top: '68%', height: '10%' }}>
            <img src={spriteUrl('item-trophy-piece.webp')} alt="Trophy piece" />
          </div>
          <div className={`prop-sprite ${highlight === 'pieces' ? 'hint-glow' : ''}`} style={{ left: '60%', top: '68%', height: '10%' }}>
            <img src={spriteUrl('item-trophy-piece.webp')} alt="Trophy piece" />
          </div>
        </>
      )}
      {showTrophy && (
        <div className="prop-sprite trophy-prop" style={{ left: '58%', top: '68%', height: '7%' }}>
          <img src={spriteUrl(save.flags.assembledCup ? 'item-cup.webp' : 'item-trophy-piece.webp')} alt="Trophy" />
        </div>
      )}
      {pickup && <img className="pickup-fly" src={pickup} alt="" />}
      {spots.map((spot) => {
        if (spot.id === 'wrench' && !showWrench) return null
        if (spot.id === 'horn' && !showHorn) return null
        if (spot.id === 'windup' && !showWindup) return null
        if (spot.id === 'turbo' && !showTurbo) return null
        if (spot.id === 'gear' && !showGear) return null
        if (spot.id === 'map' && !showMap) return null
        return (
          <button
            key={`${spot.room}-${spot.id}`}
            type="button"
            className={`hotspot ${spot.kind === 'exit' ? 'exit-hotspot' : ''} ${spot.id === 'dino' ? 'dino-sleep-hotspot' : ''} ${highlight === spot.id ? 'hint' : ''}`}
            data-testid={`hotspot-${spot.id}`}
            style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }}
            aria-label={`${verb} ${spot.label}`}
            onClick={() => onHotspot(spot.id)}
          >
            {spot.kind === 'exit' ? <span className="exit-arrow" aria-hidden="true" /> : <span className="sparkle" />}
          </button>
        )
      })}
    </div>
  )
}
