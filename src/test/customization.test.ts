import { describe, expect, it } from 'vitest'
import { BODY_COLORS, DEFAULT_CAR, DYLAN_PRESET, PATTERNS, SPOILERS, WHEELS, createNewSave } from '../game/defaults'
import { applyCustomization } from '../game/adventure'

describe('racer and supercar customization', () => {
  it('offers the required customization choices', () => {
    expect(BODY_COLORS.length).toBeGreaterThanOrEqual(8)
    expect(PATTERNS.map((p) => p.id)).toEqual(['flames', 'stripes', 'lightning', 'checkered', 'starburst', 'clean'])
    expect(SPOILERS).toHaveLength(5)
    expect(WHEELS).toHaveLength(5)
  })

  it('stores appearance and car choices on the save', () => {
    const save = createNewSave(0, {
      ...DYLAN_PRESET,
      name: 'Riley',
      skin: 'deep',
      hairStyle: 'ponytail',
      hairColor: 'black',
      jacketColor: 'electric-blue',
    })
    save.car = {
      ...DEFAULT_CAR,
      bodyColor: 'neon-lime',
      pattern: 'lightning',
      number: '24',
      spoiler: 'hyper',
      wheels: 'gold',
    }
    const next = applyCustomization(save)
    expect(next.racer.name).toBe('Riley')
    expect(next.racer.hairStyle).toBe('ponytail')
    expect(next.car.bodyColor).toBe('neon-lime')
    expect(next.car.number).toBe('24')
    expect(next.flags.openedCustomizer).toBe(true)
  })
})
