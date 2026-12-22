import atlasJson from './atlas.json'

/** Painted puppets. Coordinates in `def` are in original sprite pixels and get mapped to atlas pixels. */
export type RigId = 'hero' | 'sparky' | 'bolt' | 'ziggy' | 'viper' | 'rex'
export type Pt = [number, number]
export interface Bone { parent: string | null; x: number; y: number }
export interface Influence { bone: string; a: Pt; b: Pt; r: number }
/** Which painted layers make up each hairstyle. */
export const HAIR: Record<string, string[]> = { spiky: ['head'], short: ['headShort'], buzz: ['headBuzz'], curly: ['headShort', 'hairCurl'], wavy: ['head', 'hairLong'], ponytail: ['head', 'hairTail'] }
const HAIR_LAYERS = [...new Set(Object.values(HAIR).flat())]
export const hairAlpha = (style: string): Record<string, number> => Object.fromEntries(HAIR_LAYERS.map((l) => [l, (HAIR[style] ?? HAIR.spiky).includes(l) ? 1 : 0]))
export interface Face { layer: string; eyes: [number, number, number, number][]; mouth: [number, number, number, number]; head: [number, number, number, number] }
export interface LayerDef { name: string; bone?: string; skin?: Influence[]; cell: number }
export interface Rig {
  id: RigId; w: number; h: number; aw: number; ah: number
  rects: Record<string, [number, number, number, number, number, number]>
  layers: LayerDef[]; bones: Record<string, Bone>; boneOrder: string[]; face: Face
  foot: Pt; /** painted height in atlas px, feet to top of head */ tall: number
  /** where dialogue should centre a portrait shot */ portrait: [number, number, number]
}
type Raw = Record<RigId, { w: number; h: number; aw: number; ah: number; layers: Record<string, [number, number, number, number, number, number]> }>
const ATLAS = atlasJson as unknown as Raw

interface Def {
  pad: Pt; foot: Pt; top: number; portrait: [number, number, number]
  bones: Record<string, [string | null, number, number]>
  layers: [string, string | [string, number, number, number, number, number][], number?][]
  face: { layer: string; eyes: [number, number, number, number][]; mouth: [number, number, number, number]; head: [number, number, number, number] }
}
const S = 2
const LEGS = (lx: number, rx: number, hip: number, knee: number, foot: number, lf: number, rf: number): Def['bones'] => ({
  legL: ['hips', lx, hip], kneeL: ['legL', (lx + lf) / 2, knee], footL: ['kneeL', lf, foot],
  legR: ['hips', rx, hip], kneeR: ['legR', (rx + rf) / 2, knee], footR: ['kneeR', rf, foot],
})
const legSkin = (lx: number, rx: number, hip: number, knee: number, foot: number, lf: number, rf: number): [string, number, number, number, number, number][] => [
  ['legL', lx, hip + 8, (lx + lf) / 2, knee - 6, 10], ['kneeL', (lx + lf) / 2, knee + 6, lf, foot - 12, 10], ['footL', lf, foot + 4, lf - 10, foot + 20, 12],
  ['legR', rx, hip + 8, (rx + rf) / 2, knee - 6, 10], ['kneeR', (rx + rf) / 2, knee + 6, rf, foot - 12, 10], ['footR', rf, foot + 4, rf + 12, foot + 14, 12],
]
const kid = (head: string): Pick<Def, 'foot' | 'bones'> => ({
  foot: [105, 408],
  bones: {
    root: [null, 105, 408], hips: ['root', 105, 232], chest: ['hips', 105, 205], [head]: ['chest', 113, 104],
    arm: ['chest', 152, 122], arm2: ['chest', 157, 118], fore2: ['arm2', 165, 166], scarf: ['chest', 112, 108], hairL: ['head', 78, 60], hairR: ['head', 154, 40], ...LEGS(84, 128, 240, 312, 372, 62, 146),
  },
})
const kidBody: [string, number, number, number, number, number][] = [
  ['chest', 105, 116, 105, 190, 38], ['chest', 14, 185, 82, 190, 42], ['hips', 92, 216, 120, 216, 24], ...legSkin(84, 128, 240, 312, 372, 62, 146),
]

const DEFS: Record<RigId, Def> = {
  hero: {
    pad: [14, 22], top: -8, portrait: [113, 78, 116], ...kid('head'),
    layers: [['body', kidBody, 16], ['hairLong', [['head', 100, 40, 128, 40, 30], ['hairL', 66, 110, 64, 150, 14], ['hairR', 162, 100, 164, 140, 12]], 14], ['hairTail', [['head', 150, 14, 156, 20, 6], ['hairR', 176, 70, 172, 110, 10]], 12], ['armDown', [['arm2', 158, 124, 162, 156, 9], ['fore2', 168, 182, 170, 236, 9]], 14], ['armUp', 'arm'], ['head', 'head'], ['headShort', 'head'], ['headBuzz', 'head'], ['hairCurl', 'head'], ['scarf', [['scarf', 125, 118, 132, 160, 6], ['chest', 104, 104, 128, 112, 16]], 14]],
    face: { layer: 'head', eyes: [[96.3, 60, 9.5, 8], [128.7, 56, 9, 8.4]], mouth: [115, 83.5, 19, 8.5], head: [115, 62, 42, 46] },
  },
  ziggy: {
    pad: [10, 8], top: 0, portrait: [108, 78, 112], ...kid('head'),
    layers: [['body', kidBody, 16], ['arm', 'arm'], ['head', 'head']],
    face: { layer: 'head', eyes: [[94, 61, 8.5, 9], [119.5, 57.5, 8.5, 9]], mouth: [110, 81, 16, 8], head: [108, 60, 38, 46] },
  },
  sparky: {
    pad: [10, 8], foot: [100, 402], top: 0, portrait: [100, 74, 112],
    bones: {
      root: [null, 100, 402], hips: ['root', 100, 246], chest: ['hips', 100, 214], head: ['chest', 100, 104], armL: ['chest', 26, 188], armR: ['chest', 162, 130],
      ...LEGS(76, 128, 252, 316, 376, 48, 142),
    },
    layers: [['body', [['chest', 100, 122, 100, 200, 56], ['hips', 84, 232, 116, 232, 26], ...legSkin(76, 128, 252, 316, 376, 48, 142)], 16], ['armR', 'armR'], ['head', 'head'], ['armL', 'armL']],
    face: { layer: 'head', eyes: [[93, 51, 9, 7.5], [115.5, 51, 8.5, 7.5]], mouth: [105, 79, 15, 8], head: [102, 62, 36, 46] },
  },
  bolt: {
    pad: [10, 8], foot: [132, 404], top: 0, portrait: [130, 116, 142],
    bones: { root: [null, 132, 404], chest: ['root', 132, 338], head: ['chest', 131, 188], ant: ['head', 124, 50], armL: ['chest', 56, 216], armR: ['chest', 208, 216] },
    layers: [
      ['body', [['chest', 132, 210, 132, 312, 60], ['root', 60, 370, 210, 370, 26]], 18], ['armL', 'armL'], ['armR', 'armR'],
      ['head', [['head', 131, 120, 131, 124, 66], ['ant', 120, 4, 124, 40, 4]], 16],
    ],
    face: { layer: 'head', eyes: [[109, 118, 22, 24], [163.5, 113, 21, 24]], mouth: [135, 153, 29, 14], head: [130, 120, 74, 72] },
  },
  viper: {
    pad: [10, 8], foot: [70, 404], top: 0, portrait: [74, 52, 78],
    bones: { root: [null, 70, 404], hips: ['root', 66, 236], chest: ['hips', 68, 172], head: ['chest', 74, 62], ...LEGS(46, 86, 236, 300, 356, 36, 102) },
    layers: [['body', [['chest', 66, 90, 66, 158, 52], ['hips', 58, 210, 76, 210, 18], ...legSkin(46, 86, 236, 300, 356, 36, 102)], 14], ['head', 'head']],
    face: { layer: 'head', eyes: [], mouth: [75, 49, 10, 4.5], head: [76, 38, 21, 30] },
  },
  rex: {
    pad: [12, 10], foot: [180, 402], top: 0, portrait: [96, 84, 122],
    bones: {
      root: [null, 180, 402], chest: ['root', 190, 300], head: ['chest', 128, 150], arm: ['chest', 178, 212], gearA: ['chest', 247, 243], gearB: ['chest', 173, 172],
      t1: ['chest', 262, 282], t2: ['t1', 312, 306], t3: ['t2', 352, 280], t4: ['t3', 360, 230], legL: ['root', 112, 250], legR: ['root', 236, 268],
    },
    layers: [
      ['body', [
        ['chest', 150, 190, 200, 240, 62], ['chest', 230, 230, 240, 250, 42], ['t1', 280, 285, 306, 302, 24], ['t2', 318, 300, 346, 284, 18], ['t3', 358, 270, 360, 240, 14], ['t4', 350, 208, 314, 188, 8],
        ['legL', 104, 270, 100, 300, 16], ['legL', 130, 320, 90, 380, 22], ['legR', 226, 290, 246, 320, 18], ['legR', 250, 345, 230, 392, 24],
      ], 16],
      ['gearA', 'gearA'], ['gearB', 'gearB'], ['arm', 'arm'], ['head', 'head'], ['eye', 'head'],
    ],
    face: { layer: 'head', eyes: [], mouth: [72, 127, 70, 15], head: [96, 80, 96, 84] },
  },
}

function build(id: RigId): Rig {
  const a = ATLAS[id], d = DEFS[id], [px, py] = d.pad
  const X = (x: number) => (x + px) * S, Y = (y: number) => (y + py) * S
  const bones: Record<string, Bone> = {}
  for (const [k, [parent, x, y]] of Object.entries(d.bones)) bones[k] = { parent, x: X(x), y: Y(y) }
  const order: string[] = []
  const visit = (k: string) => { if (order.includes(k)) return; const p = bones[k].parent; if (p) visit(p); order.push(k) }
  Object.keys(bones).forEach(visit)
  const layers: LayerDef[] = d.layers.map(([name, s, cell]) => typeof s === 'string'
    ? { name, bone: s, cell: 9999 }
    : { name, cell: cell ?? 16, skin: s.map(([bone, x1, y1, x2, y2, r]) => ({ bone, a: [X(x1), Y(y1)] as Pt, b: [X(x2), Y(y2)] as Pt, r: r * S })) })
  const e = (v: [number, number, number, number]): [number, number, number, number] => [X(v[0]), Y(v[1]), v[2] * S, v[3] * S]
  return {
    id, w: a.w, h: a.h, aw: a.aw, ah: a.ah, rects: a.layers, layers, bones, boneOrder: order,
    face: { layer: d.face.layer, eyes: d.face.eyes.map(e), mouth: e(d.face.mouth), head: e(d.face.head) },
    foot: [X(d.foot[0]), Y(d.foot[1])], tall: (d.foot[1] - d.top) * S, portrait: [X(d.portrait[0]), Y(d.portrait[1]), d.portrait[2] * S],
  }
}
export const RIGS: Record<RigId, Rig> = { hero: build('hero'), sparky: build('sparky'), bolt: build('bolt'), ziggy: build('ziggy'), viper: build('viper'), rex: build('rex') }
