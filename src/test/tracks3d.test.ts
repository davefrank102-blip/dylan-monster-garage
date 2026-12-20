import { describe, expect, it } from 'vitest'
import { createTrackLayout, featuresFor, trackHasVerticalLoop } from '../three/tracks'
import { paintLiveryCanvas } from '../three/livery'
import { DEFAULT_CAR } from '../game/defaults'

describe('3D Hot Wheels track layouts', () => {
  it('builds four closed curves with vertical mega-loops', () => {
    for (const id of ['rookie', 'turbo', 'stunt', 'championship'] as const) {
      const layout = createTrackLayout(id)
      expect(layout.curve.closed).toBe(true)
      expect(layout.loopRanges.length).toBeGreaterThan(0)
      expect(trackHasVerticalLoop(layout)).toBe(true)
      expect(layout.features.some((f) => f.kind === 'boost')).toBe(true)
      expect(layout.features.some((f) => f.kind === 'star')).toBe(true)
      expect(layout.features.some((f) => f.kind === 'ramp')).toBe(true)
    }
  })

  it('adds T-Rex, shark, and crusher hazards on the later tracks', () => {
    expect(featuresFor('stunt').some((f) => f.kind === 'trex')).toBe(true)
    expect(featuresFor('stunt').some((f) => f.kind === 'shark')).toBe(true)
    expect(featuresFor('championship').some((f) => f.kind === 'crusher')).toBe(true)
    expect(featuresFor('rookie').some((f) => f.kind === 'trex')).toBe(false)
  })

  it('paints a numbered livery canvas for the 3D supercar', () => {
    const canvas = paintLiveryCanvas({ ...DEFAULT_CAR, number: '24', pattern: 'flames' })
    expect(canvas.width).toBe(1024)
    expect(canvas.height).toBe(512)
  })
})
