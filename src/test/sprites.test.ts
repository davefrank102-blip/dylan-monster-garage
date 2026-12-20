import { describe, expect, it } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { CHAR_SPRITES, ITEM_SPRITES, SPRITE_FILES, VERB_SPRITES } from '../data/sprites'

describe('hand-painted sprite pack', () => {
  it('ships all 21 transparent cutouts in public/art/sprites', () => {
    expect(SPRITE_FILES).toHaveLength(21)
    for (const file of SPRITE_FILES) {
      expect(existsSync(resolve('public/art/sprites', file))).toBe(true)
    }
  })

  it('maps verbs, items, and characters onto painted assets', () => {
    expect(VERB_SPRITES.look).toBe('icon-look.webp')
    expect(VERB_SPRITES.customizer).toBe('icon-customizer.webp')
    expect(ITEM_SPRITES.wrench).toBe('item-wrench.webp')
    expect(ITEM_SPRITES.championshipCup).toBe('item-cup.webp')
    expect(CHAR_SPRITES.dino).toBe('char-robodino.webp')
  })
})
