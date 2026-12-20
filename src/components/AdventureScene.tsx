import { useMemo } from 'react'
import type { GameSave, Verb } from '../types'
import { ROOM_BACKGROUNDS, assetUrl, hotspotsFor } from '../data/rooms'
import { CHAR_SPRITES, HOTSPOT_PROPS, spriteUrl } from '../data/sprites'
import { RacerBody } from '../render/RacerArt'
import { SuperCar } from '../render/CarArt'

interface Props {
  save: GameSave
  verb: Verb
  highlight: string | null
  pickup: string | null
  onHotspot: (id: string) => void
}

function Actor({
  src,
  alt,
  className,
  hint,
}: {
  src: string
  alt: string
  className: string
  hint?: boolean
}) {
  return (
    <div className={`actor painted-actor ${className} ${hint ? 'hint-glow' : ''}`}>
      <span className="contact-shadow" />
      <img src={src} alt={alt} />
    </div>
  )
}

export function AdventureScene({ save, verb, highlight, pickup, onHotspot }: Props) {
  const spots = useMemo(() => hotspotsFor(save.room), [save.room])
  const showWrench = save.room === 'garage' && !save.flags.foundWrench
  const showHorn = save.room === 'garage' && !save.flags.foundHorn
  const showWindup = save.room === 'garage' && !save.flags.foundWindup && !save.flags.wokeDino
  const showTurbo = save.room === 'paint' && save.flags.matchedBolts && !save.flags.foundTurbo
  const showGear = save.room === 'arena' && !save.flags.foundGear
  const showMap = save.room === 'arena' && save.flags.fixedGear && !save.flags.foundMap
  const showKey = save.room === 'garage' && save.flags.wokeDino && !save.flags.gotTrackKey

  return (
    <div className="adventure" data-testid="adventure-scene">
      <img className="room-bg" src={assetUrl(ROOM_BACKGROUNDS[save.room])} alt="" />
      <div className="chapter-chip" data-testid="chapter-chip">
        Chapter {save.chapter}
      </div>
      {save.room === 'garage' && (
        <>
          <Actor src={spriteUrl(CHAR_SPRITES.sparky)} alt="Chief Sparky" className="sparky-actor" hint={highlight === 'sparky'} />
          <Actor src={spriteUrl(CHAR_SPRITES.bolt)} alt="Bolt" className="bolt-actor" hint={highlight === 'bolt'} />
          <div className={`actor player-actor painted-actor ${highlight === 'playerSpot' ? 'hint-glow' : ''}`}>
            <span className="contact-shadow" />
            <RacerBody racer={save.racer} height={188} />
          </div>
          <Actor
            src={spriteUrl(CHAR_SPRITES.dino)}
            alt="Robo-dino"
            className={`dino-actor ${save.flags.wokeDino ? 'awake' : 'asleep'}`}
            hint={highlight === 'dino'}
          />
          <div className="car-on-floor">
            <span className="contact-shadow wide" />
            <SuperCar car={save.car} upgrades={save.upgrades} width={210} />
          </div>
        </>
      )}
      {save.room === 'paint' && (
        <>
          <Actor src={spriteUrl(CHAR_SPRITES.sparky)} alt="Chief Sparky" className="sparky-paint" hint={highlight === 'sparkyPaint'} />
          <Actor src={spriteUrl(CHAR_SPRITES.ziggy)} alt="Ziggy" className="ziggy-actor" hint={highlight === 'ziggy'} />
          <div className="prop-sprite paint-cans-prop">
            <span className="contact-shadow" />
            <img src={spriteUrl('item-paint-cans.webp')} alt="Paint cans" />
          </div>
          <div className="car-on-lift">
            <span className="contact-shadow wide" />
            <SuperCar car={save.car} upgrades={save.upgrades} width={230} />
          </div>
        </>
      )}
      {save.room === 'arena' && (
        <>
          <Actor src={spriteUrl(CHAR_SPRITES.sparky)} alt="Chief Sparky" className="sparky-arena" hint={highlight === 'sparkyArena'} />
          <Actor src={spriteUrl(CHAR_SPRITES.viper)} alt="Viper Vance" className="viper-arena" hint={highlight === 'viperArena'} />
        </>
      )}
      {save.room === 'podium' && (
        <>
          <Actor src={spriteUrl(CHAR_SPRITES.sparky)} alt="Chief Sparky" className="sparky-podium" hint={highlight === 'sparkyPodium'} />
          <Actor src={spriteUrl(CHAR_SPRITES.viper)} alt="Viper Vance" className="viper-podium" hint={highlight === 'viper'} />
          <div className={`actor player-podium painted-actor ${highlight === 'playerSpot' ? 'hint-glow' : ''}`}>
            <span className="contact-shadow" />
            <RacerBody racer={save.racer} height={176} />
          </div>
          <div className="prop-sprite trophy-prop">
            <img src={spriteUrl(save.flags.assembledCup ? 'item-cup.webp' : 'item-trophy-piece.webp')} alt="Trophy" />
          </div>
          <div className="car-podium">
            <span className="contact-shadow wide" />
            <SuperCar car={save.car} upgrades={save.upgrades} width={200} />
          </div>
        </>
      )}
      {showWrench && (
        <div className={`prop-sprite wrench-prop ${highlight === 'wrench' ? 'hint-glow' : ''}`}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.wrench)} alt="Wrench" />
        </div>
      )}
      {showHorn && (
        <div className={`prop-sprite horn-prop ${highlight === 'horn' ? 'hint-glow' : ''}`}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.horn)} alt="Horn" />
        </div>
      )}
      {showWindup && (
        <div className={`prop-sprite windup-prop ${highlight === 'windup' ? 'hint-glow' : ''}`}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.windup)} alt="Wind-up key" />
        </div>
      )}
      {showKey && (
        <div className={`prop-sprite key-prop ${highlight === 'gate' ? 'hint-glow' : ''}`}>
          <img src={spriteUrl(HOTSPOT_PROPS.gate)} alt="Track key" />
        </div>
      )}
      {showTurbo && (
        <div className={`prop-sprite turbo-prop ${highlight === 'turbo' ? 'hint-glow' : ''}`}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.turbo)} alt="Turbo" />
        </div>
      )}
      {showGear && (
        <div className={`prop-sprite gear-prop ${highlight === 'gear' ? 'hint-glow' : ''}`}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.gear)} alt="Golden gear" />
        </div>
      )}
      {showMap && (
        <div className={`prop-sprite map-prop ${highlight === 'map' ? 'hint-glow' : ''}`}>
          <span className="contact-shadow" />
          <img src={spriteUrl(HOTSPOT_PROPS.map)} alt="Shortcut map" />
        </div>
      )}
      {pickup && (
        <img className="pickup-fly" src={pickup} alt="" />
      )}
      {spots.map((spot) => {
        if (spot.id === 'wrench' && !showWrench) return null
        if (spot.id === 'horn' && !showHorn) return null
        if (spot.id === 'windup' && !showWindup) return null
        if (spot.id === 'turbo' && !showTurbo) return null
        if (spot.id === 'gear' && !showGear) return null
        if (spot.id === 'map' && !showMap) return null
        return (
          <button
            key={spot.id}
            type="button"
            className={`hotspot ${highlight === spot.id ? 'hint' : ''}`}
            data-testid={`hotspot-${spot.id}`}
            style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${spot.w}%`, height: `${spot.h}%` }}
            aria-label={`${verb} ${spot.label}`}
            onClick={() => onHotspot(spot.id)}
          >
            <span className="sparkle" />
          </button>
        )
      })}
    </div>
  )
}
