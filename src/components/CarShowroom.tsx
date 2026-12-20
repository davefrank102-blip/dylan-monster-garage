import { useEffect, useRef } from 'react'
import type { CarCustomization, Upgrades } from '../types'
import { EMPTY_UPGRADES } from '../game/defaults'
import { startShowroom, type ShowroomHandle } from '../three/showroom'

interface Props {
  car: CarCustomization
  upgrades?: Upgrades
  burstKey?: string
}

export function CarShowroom({ car, upgrades = EMPTY_UPGRADES, burstKey }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const handleRef = useRef<ShowroomHandle | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const handle = startShowroom(canvas, car, upgrades)
    handleRef.current = handle
    return () => {
      handle.stop()
      handleRef.current = null
    }
    // Showroom owns its WebGL lifecycle; car updates flow through setCar.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    handleRef.current?.setCar(car, upgrades)
    if (burstKey) handleRef.current?.burst()
  }, [burstKey, car, upgrades])

  return <canvas ref={canvasRef} className="showroom-canvas" data-testid="showroom-canvas" />
}
