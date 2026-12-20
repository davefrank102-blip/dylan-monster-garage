import { useEffect, useRef, useState } from 'react'
import type { GameSave, TrackId } from '../types'
import type { RaceInput, RaceState } from '../game/raceLogic'
import { startRaceEngine, type RaceEngineHandle } from '../render/raceEngine'
import { startEngine, stopEngine, setEnginePitch } from '../audio/sfx'

interface Props {
  save: GameSave
  track: TrackId
  onCallout: (text: string) => void
  onSfx: (name: string) => void
  onFinish: (state: RaceState) => void
}

export function RaceView({ save, track, onCallout, onSfx, onFinish }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<RaceEngineHandle | null>(null)
  const calloutRef = useRef(onCallout)
  const sfxRef = useRef(onSfx)
  const [race, setRace] = useState<RaceState | null>(null)
  const finishedRef = useRef(false)
  calloutRef.current = onCallout
  sfxRef.current = onSfx

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    finishedRef.current = false
    startEngine()
    const engine = startRaceEngine(
      canvas,
      {
        track,
        neverFail: save.neverFail,
        upgrades: save.upgrades,
        car: save.car,
        playerName: save.racer.name,
      },
      (state) => {
        setEnginePitch(state.player.speed)
        setRace((prev) => {
          if (
            !prev ||
            prev.finished !== state.finished ||
            prev.started !== state.started ||
            prev.lap !== state.lap ||
            prev.stars !== state.stars
          ) {
            return state
          }
          return prev
        })
      },
      (kind, state) => {
        if (kind === 'countdown') calloutRef.current(String(Math.max(1, Math.ceil(state.countdown))))
        if (kind === 'go') calloutRef.current('GO!')
        if (kind === 'star') {
          sfxRef.current('star')
          calloutRef.current('Flame star!')
        }
        if (kind === 'boost') {
          sfxRef.current('turbo')
          calloutRef.current('Turbo boost!')
        }
        if (kind === 'hazard') {
          sfxRef.current('chomp')
          calloutRef.current(state.lastCallout)
        }
        if (kind === 'finish' && !finishedRef.current) {
          finishedRef.current = true
          sfxRef.current('cheer')
          calloutRef.current(state.lastCallout)
          setRace(state)
        }
      },
    )
    engineRef.current = engine

    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') engine.setInput({ left: true })
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') engine.setInput({ right: true })
      if (e.key === ' ' || e.key === 'Spacebar') {
        e.preventDefault()
        engine.setInput({ turbo: true })
        sfxRef.current('turbo')
      }
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') engine.setInput({ jump: true })
    }
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') engine.setInput({ left: false })
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') engine.setInput({ right: false })
      if (e.key === ' ' || e.key === 'Spacebar') engine.setInput({ turbo: false })
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') engine.setInput({ jump: false })
    }
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    return () => {
      engine.stop()
      stopEngine()
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
    }
  }, [save.car, save.neverFail, save.racer.name, save.upgrades, track])

  const hold = (partial: Partial<RaceInput>, active: boolean) => {
    engineRef.current?.setInput(
      Object.fromEntries(Object.keys(partial).map((k) => [k, active])) as Partial<RaceInput>,
    )
  }

  return (
    <div className="race-view" data-testid="race-view">
      <canvas ref={canvasRef} data-testid="race-canvas" />
      <div className="race-controls">
        <button
          type="button"
          className="race-btn"
          data-testid="race-left"
          onPointerDown={() => hold({ left: true }, true)}
          onPointerUp={() => hold({ left: true }, false)}
          onPointerLeave={() => hold({ left: true }, false)}
        >
          ◀
        </button>
        <button
          type="button"
          className="race-btn"
          data-testid="race-right"
          onPointerDown={() => hold({ right: true }, true)}
          onPointerUp={() => hold({ right: true }, false)}
          onPointerLeave={() => hold({ right: true }, false)}
        >
          ▶
        </button>
        <button
          type="button"
          className="race-btn turbo"
          data-testid="race-turbo"
          onPointerDown={() => {
            hold({ turbo: true }, true)
            sfxRef.current('turbo')
          }}
          onPointerUp={() => hold({ turbo: true }, false)}
        >
          🔥
        </button>
        <button
          type="button"
          className="race-btn"
          data-testid="race-jump"
          onPointerDown={() => hold({ jump: true }, true)}
          onPointerUp={() => hold({ jump: true }, false)}
        >
          ⬆
        </button>
      </div>
      {race?.finished && (
        <button type="button" className="big-btn race-continue" data-testid="race-continue" onClick={() => onFinish(race)}>
          Continue
        </button>
      )}
    </div>
  )
}
