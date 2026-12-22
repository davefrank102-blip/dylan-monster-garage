import type { RacerAppearance } from '../types'
import { hairHex, helmetHex, jacketHex, skinHex, visorHex } from '../game/defaults'
import { assetUrl } from '../data/assets'

export function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(url)); i.src = url })
}
type RGB = [number, number, number]
const rgb = (h: string): RGB => { const n = Number.parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255] }
/** Trim colours that flatter each jacket. */
const TRIM: Record<RacerAppearance['jacketColor'], [string, string]> = {
  'flame-red': ['#f0a828', '#2a4a9c'], 'electric-blue': ['#ffd21f', '#ff6a1a'], lime: ['#fff3a0', '#5a35c8'], gold: ['#fff6d2', '#c42a20'], purple: ['#ffd21f', '#19b8c8'], midnight: ['#ff7a18', '#4aa8ff'],
}
let source: Promise<{ base: HTMLImageElement; masks: Uint8ClampedArray[]; px: ImageData }> | null = null
function load() {
  return (source ??= (async () => {
    const [base, ...m] = await Promise.all(['hero.webp', 'hero-mask-a.png', 'hero-mask-b.png', 'hero-mask-c.png'].map((f) => loadImage(assetUrl(`art/rigs/${f}`))))
    const read = (i: HTMLImageElement) => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true })!; x.drawImage(i, 0, 0); return x.getImageData(0, 0, i.width, i.height) }
    return { base, masks: m.map((i) => read(i).data), px: read(base) }
  })())
}
/** Repaints the hero's materials while keeping the brushwork: each pixel keeps its light, only the pigment changes. */
export async function paintHero(r: RacerAppearance): Promise<HTMLCanvasElement> {
  const { masks: [A, B, C], px } = await load()
  const out = new ImageData(new Uint8ClampedArray(px.data), px.width, px.height), d = out.data
  const [t1, t2] = TRIM[r.jacketColor], blonde = r.hairColor === 'blonde' || r.hairColor === 'silver'
  // [mask, channel, pigment, painted reference light, contrast]
  const jobs: [Uint8ClampedArray, number, RGB, number, number][] = [
    [A, 0, mute(rgb(jacketHex(r.jacketColor))), r.jacketColor === 'midnight' ? 96 : 92, 1.05], [A, 1, mute(rgb(t1)), 128, 1], [A, 2, mute(rgb(t2)), 142, 1],
    [B, 1, r.hairColor === 'blonde' ? [238, 184, 84] : rgb(hairHex(r.hairColor)), blonde ? 74 : r.hairColor === 'black' ? 92 : 70, blonde ? 0.8 : 1], [B, 2, mute(rgb(helmetHex(r.helmetColor))), 128, 1], [C, 0, r.helmetColor === 'white' ? [40, 90, 200] : [250, 240, 215], 96, 1],
    [C, 1, rgb(r.visorColor === 'rainbow' ? '#ff5ad0' : visorHex(r.visorColor)), r.visorColor === 'smoke' ? 90 : 58, 0.9],
  ]
  const skin = rgb(skinHex(r.skin)), warm: RGB = [206, 138, 86] // painted skin average
  const gain: RGB = [skin[0] / warm[0], skin[1] / warm[1], skin[2] / warm[2]]
  for (let i = 0; i < d.length; i += 4) {
    if (!d[i + 3]) continue
    const R = px.data[i], G = px.data[i + 1], Bl = px.data[i + 2], L = R * 0.35 + G * 0.5 + Bl * 0.15
    let k = B[i] / 255
    if (k > 0.02) { const keep = 1 - k; d[i] = R * keep + min255(R * gain[0]) * k; d[i + 1] = G * keep + min255(G * gain[1]) * k; d[i + 2] = Bl * keep + min255(Bl * gain[2]) * k }
    for (const [M, c, p, ref, con] of jobs) {
      k = M[i + c] / 255; if (k <= 0.02) continue
      const l = Math.pow(L / ref, con), hi = Math.max(0, l - 1.35) * 90, dim = Math.max(0, 1 - l)
      // shadows run warm, the way a painter would mix them
      for (let q = 0; q < 3; q++) d[i + q] = d[i + q] * (1 - k) + min255(p[q] * l * (1 - dim * (q === 0 ? -0.1 : q === 1 ? 0.12 : 0.3)) + hi) * k
    }
  }
  const c = document.createElement('canvas'); c.width = px.width; c.height = px.height; c.getContext('2d')!.putImageData(out, 0, 0)
  return c
}
/** Pull shop-window colours toward the palette the rooms were painted in. */
const mute = ([r, g, b]: RGB): RGB => { const l = r * 0.35 + g * 0.5 + b * 0.15; return [r * 0.86 + l * 0.14 + 6, g * 0.86 + l * 0.14, b * 0.8 + l * 0.12] }
const min255 = (v: number) => (v > 255 ? 255 : v)
