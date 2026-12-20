import { useMemo } from 'react'
import type { GameSave, Verb } from '../types'
import { ROOM_BACKGROUNDS, assetUrl, hotspotsFor } from '../data/rooms'
import { RacerBody } from '../render/RacerArt'
import { SuperCar } from '../render/CarArt'

interface Props {
  save: GameSave
  verb: Verb
  highlight: string | null
  onHotspot: (id: string) => void
}

export function AdventureScene({ save, verb, highlight, onHotspot }: Props) {
  const spots = useMemo(() => hotspotsFor(save.room), [save.room])
  const showWrench = save.room === 'garage' && !save.flags.foundWrench
  const showHorn = save.room === 'garage' && !save.flags.foundHorn
  const showWindup = save.room === 'garage' && !save.flags.foundWindup && !save.flags.wokeDino
  const showTurbo = save.room === 'paint' && save.flags.matchedBolts && !save.flags.foundTurbo
  const showGear = save.room === 'arena' && !save.flags.foundGear
  const showMap = save.room === 'arena' && save.flags.fixedGear && !save.flags.foundMap

  return (
    <div className="adventure" data-testid="adventure-scene">
      <img className="room-bg" src={assetUrl(ROOM_BACKGROUNDS[save.room])} alt="" />
      <div className="chapter-chip" data-testid="chapter-chip">
        Chapter {save.chapter}
      </div>
      {save.room === 'garage' && (
        <>
          <div className="actor sparky-actor">
            <img src={assetUrl('art/portrait-sparky.webp')} alt="Chief Sparky" />
          </div>
          <div className="actor bolt-actor">
            <img src={assetUrl('art/portrait-bolt.webp')} alt="Bolt" />
          </div>
          <div className="actor player-actor">
            <RacerBody racer={save.racer} height={150} />
          </div>
          <div className="car-on-floor">
            <SuperCar car={save.car} upgrades={save.upgrades} width={220} />
          </div>
          {save.flags.wokeDino && <div className="dino-awake">😊</div>}
        </>
      )}
      {save.room === 'paint' && (
        <>
          <div className="actor sparky-paint">
            <img src={assetUrl('art/portrait-sparky.webp')} alt="Chief Sparky" />
          </div>
          <div className="actor ziggy-actor">
            <img src={assetUrl('art/portrait-ziggy.webp')} alt="Ziggy" />
          </div>
          <div className="car-on-lift">
            <SuperCar car={save.car} upgrades={save.upgrades} width={240} />
          </div>
        </>
      )}
      {save.room === 'arena' && (
        <>
          <div className="actor sparky-arena">
            <img src={assetUrl('art/portrait-sparky.webp')} alt="Chief Sparky" />
          </div>
          <div className="actor viper-arena">
            <img src={assetUrl('art/portrait-viper.webp')} alt="Viper Vance" />
          </div>
        </>
      )}
      {save.room === 'podium' && (
        <>
          <div className="actor sparky-podium">
            <img src={assetUrl('art/portrait-sparky.webp')} alt="Chief Sparky" />
          </div>
          <div className="actor viper-podium">
            <img src={assetUrl('art/portrait-viper.webp')} alt="Viper Vance" />
          </div>
          <div className="actor player-podium">
            <RacerBody racer={save.racer} height={160} />
          </div>
          <div className="car-podium">
            <SuperCar car={save.car} upgrades={save.upgrades} width={200} />
          </div>
        </>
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
