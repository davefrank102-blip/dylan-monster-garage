import * as THREE from 'three'
import type { BodyColor, CarCustomization, CarPattern, RacerAppearance } from '../types'
import { bodyColorHex, helmetHex, wheelHex } from '../game/defaults'

/** Paint job, unwrapped: across = nose to tail, down = left sill, over the top, right sill. */
export function paintLivery(car: { color: string; pattern: CarPattern; number: string }): HTMLCanvasElement {
  const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); if (!x) return c
  const col = new THREE.Color(car.color), hsl = { h: 0, s: 0, l: 0 }; col.getHSL(hsl); const shade = (d: number) => `#${new THREE.Color().setHSL(hsl.h, hsl.s, Math.max(0, Math.min(1, hsl.l + d))).getHexString()}`, dark = hsl.l < 0.25, light = hsl.l > 0.8
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(-0.14)); g.addColorStop(0.3, car.color); g.addColorStop(0.5, shade(0.05)); g.addColorStop(0.7, car.color); g.addColorStop(1, shade(-0.14)); x.fillStyle = g; x.fillRect(0, 0, W, H)
  const trim = dark ? '#ffb81c' : light ? '#e23b2f' : '#fff4d8', both = (f: () => void) => { f(); x.save(); x.translate(0, H); x.scale(1, -1); f(); x.restore() }
  if (car.pattern === 'flames') {
    const flame = (cx: number, cy: number, len: number, h: number, fill: string | CanvasGradient) => { x.fillStyle = fill; x.beginPath(); x.moveTo(cx - 60, cy - h); x.bezierCurveTo(cx + len * 0.35, cy - h * 1.05, cx + len * 0.4, cy - h * 0.2, cx + len, cy - h * 0.7); x.bezierCurveTo(cx + len * 0.6, cy - h * 0.1, cx + len * 0.55, cy + h * 0.1, cx + len * 0.86, cy + h * 0.1); x.bezierCurveTo(cx + len * 0.5, cy + h * 0.4, cx + len * 0.35, cy + h, cx - 60, cy + h); x.fill() }
    const fire = (k: number) => { const q = x.createLinearGradient(0, 0, 620 * k, 0); q.addColorStop(0, '#ffc81f'); q.addColorStop(0.35, '#ff9a14'); q.addColorStop(0.7, '#ff5a10'); q.addColorStop(1, '#d92a12'); return q }
    both(() => { for (const [cy, len, h] of [[250, 620, 74], [350, 520, 58], [440, 600, 50], [505, 480, 34]] as const) { flame(-6, cy, len + 46, h + 9, dark ? '#7a1404' : '#3a0d06'); flame(0, cy, len, h, fire(1)); flame(0, cy, len * 0.55, h * 0.5, '#ffe14a') } })
  } else if (car.pattern === 'stripes') { for (const [y, h] of [[452, 40], [532, 40]]) { x.fillStyle = trim; x.fillRect(0, y, W, h) } both(() => { x.fillStyle = trim; x.fillRect(90, 268, 820, 12) }) }
  else if (car.pattern === 'lightning') both(() => { x.fillStyle = '#ffe14a'; x.strokeStyle = '#1a1206'; x.lineWidth = 10; x.beginPath(); ([[60, 290], [360, 226], [330, 274], [640, 214], [600, 268], [940, 236], [560, 330], [600, 284], [300, 336], [334, 290]] as const).forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.stroke(); x.fill() })
  else if (car.pattern === 'checkered') { for (let i = 0; i < 9; i++) for (let j = 0; j < 14; j++) { x.fillStyle = (i + j) % 2 ? '#14110e' : '#f6f0e2'; x.globalAlpha = Math.min(1, 0.25 + i * 0.12); x.fillRect(600 + i * 48, 176 + j * 48, 48, 48) } x.globalAlpha = 1 }
  else if (car.pattern === 'starburst') both(() => { const star = (cx: number, cy: number, r: number, f: string) => { x.fillStyle = f; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.44 : r; x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q) } x.closePath(); x.fill() }; for (const [a, b, r] of [[190, 420, 56], [330, 300, 44], [520, 250, 34], [820, 300, 60], [700, 400, 30], [920, 440, 40]] as const) { star(a, b, r + 8, '#3a0d06'); star(a, b, r, trim) } })
  // number roundels: hood and both doors
  const disc = (cx: number, cy: number, r: number, m: [number, number, number, number]) => { x.save(); x.transform(...m, cx, cy); x.fillStyle = '#14110e'; x.beginPath(); x.ellipse(0, 0, r * 1.08, r * 1.08, 0, 0, 7); x.fill(); x.fillStyle = '#fffaf0'; x.beginPath(); x.ellipse(0, 0, r * 0.96, r * 0.96, 0, 0, 7); x.fill(); x.fillStyle = '#14110e'; x.font = `900 ${r * (car.number.length > 1 ? 1.05 : 1.35)}px "Trebuchet MS", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(car.number, 0, r * 0.06); x.restore() }
  if (car.number) { disc(236, 512, 62, [0, -0.8, -1, 0]); disc(520, 262, 56, [1, 0, 0, -0.86]); disc(520, 762, 56, [-1, 0, 0, 0.86]); disc(868, 512, 70, [0, 0.8, 1, 0]) }
  // panel lines
  x.strokeStyle = 'rgba(0,0,0,.34)'; x.lineWidth = 3; both(() => { x.beginPath(); x.moveTo(410, 190); x.quadraticCurveTo(400, 300, 420, 350); x.lineTo(640, 350); x.quadraticCurveTo(660, 280, 640, 190); x.stroke(); x.beginPath(); x.moveTo(60, 380); x.quadraticCurveTo(240, 370, 380, 400); x.stroke() })
  return c
}

const curve = (k: number[], u: number) => { const n = k.length - 1, p = Math.max(0, Math.min(0.99999, u)) * n, i = Math.floor(p), t = p - i, a = k[Math.max(0, i - 1)], b = k[i], c = k[i + 1], d = k[Math.min(n, i + 2)]; return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t) }
const WIDE = [0.42, 0.8, 0.96, 0.95, 0.84, 0.8, 0.84, 0.97, 1.0, 0.95, 0.76], SHOULDER = [0.3, 0.52, 0.75, 0.72, 0.54, 0.5, 0.6, 0.8, 0.84, 0.76, 0.6], CENTRE = [0.29, 0.38, 0.46, 0.52, 0.6, 0.64, 0.68, 0.7, 0.7, 0.68, 0.58], FLOOR = [0.2, 0.15, 0.13, 0.12, 0.12, 0.12, 0.12, 0.13, 0.16, 0.22, 0.32]
let bodyGeo: THREE.BufferGeometry | null = null
function body(): THREE.BufferGeometry {
  if (bodyGeo) return bodyGeo
  const NU = 44, NV = 30, pos: number[] = [], uv: number[] = [], idx: number[] = []
  for (let i = 0; i <= NU; i++) {
    const u = i / NU, z = -1.86 + 3.72 * u, w = curve(WIDE, u), ys = curve(SHOULDER, u), yc = curve(CENTRE, u), y0 = curve(FLOOR, u), mid = (y0 + ys) / 2
    const hx = [0, w * 0.7, w * 0.94, w, w * 0.985, w * 0.84, w * 0.56, w * 0.26, 0], hy = [y0, y0, y0 + 0.05, mid, ys - 0.09, ys, ys + (yc - ys) * 0.72, yc + (ys - yc) * 0.06, yc]
    for (let j = 0; j <= NV; j++) { const v = j / NV, k = v < 0.5 ? v * 2 : (1 - v) * 2, s = v < 0.5 ? -1 : 1; pos.push(curve(hx, k) * s, curve(hy, k), z); uv.push(u, 1 - v) }
  }
  for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = a + NV + 1; idx.push(a, b, a + 1, a + 1, b, b + 1) }
  const cap = (i: number, flip: boolean) => { const c = pos.length / 3, a = i * (NV + 1); let y = 0; for (let j = 0; j <= NV; j++) y += pos[(a + j) * 3 + 1] / (NV + 1); pos.push(0, y, pos[a * 3 + 2]); uv.push(i ? 1 : 0, 0.5); for (let j = 0; j < NV; j++) { if (flip) idx.push(c, a + j, a + j + 1); else idx.push(c, a + j + 1, a + j) } }
  cap(0, false); cap(NU, true)
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return (bodyGeo = g)
}

export interface CarLook { color: string; pattern: CarPattern; number: string; spoiler: CarCustomization['spoiler']; wheels: CarCustomization['wheels']; helmet?: string; missingWheel?: boolean }
export const lookOf = (c: CarCustomization, r?: RacerAppearance, missingWheel = false): CarLook => ({ color: bodyColorHex(c.bodyColor as BodyColor), pattern: c.pattern, number: c.number, spoiler: c.spoiler, wheels: c.wheels, helmet: r && helmetHex(r.helmetColor), missingWheel })
export interface Car { group: THREE.Group; wheels: THREE.Group[]; flames: THREE.Mesh[]; repaint: (l: CarLook) => void; tick: (dt: number, speed: number, steer: number, boost: number) => void }

const dark = () => new THREE.MeshStandardMaterial({ color: '#15151a', roughness: 0.55, metalness: 0.4 })
function wheel(kind: CarCustomization['wheels']): THREE.Group {
  const g = new THREE.Group(), rim = new THREE.MeshStandardMaterial({ color: wheelHex(kind), metalness: 0.92, roughness: 0.22, emissive: kind === 'neon' ? '#39ff14' : kind === 'turbo' ? '#2a9bd8' : '#000', emissiveIntensity: 0.65 }), rubber = new THREE.MeshStandardMaterial({ color: '#1b1a1c', roughness: 0.85 })
  const tyre = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.3, 30), rubber); tyre.rotation.z = Math.PI / 2; const wall = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.065, 8, 24), rubber); wall.rotation.y = Math.PI / 2
  const wl = wall.clone(), wr = wall.clone(); wl.position.x = -0.13; wr.position.x = 0.13; const lip = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.026, 6, 24), rim); lip.rotation.y = Math.PI / 2; const l2 = lip.clone(); lip.position.x = -0.155; l2.position.x = 0.155; const back = new THREE.Mesh(new THREE.CylinderGeometry(0.235, 0.235, 0.24, 24), dark()); back.rotation.z = Math.PI / 2; g.add(tyre, wl, wr, lip, l2, back)
  const n = kind === 'chrome' ? 5 : kind === 'orange' ? 6 : kind === 'gold' ? 10 : kind === 'neon' ? 4 : 12; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.235, n > 8 ? 0.03 : 0.07), rim); p.geometry.translate(0, 0.12, 0); p.position.x = s * 0.14; p.rotation.x = (i / n) * Math.PI * 2; g.add(p) }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.33, 12), rim); hub.rotation.z = Math.PI / 2; g.add(hub); return g
}
function spoiler(k: CarCustomization['spoiler'], color: string): THREE.Group {
  const g = new THREE.Group(); if (k === 'none') return g
  const m = new THREE.MeshPhysicalMaterial({ color: k === 'hyper' ? '#39ff14' : k === 'gt' ? '#17171c' : color, metalness: 0.3, roughness: 0.25, clearcoat: 1, emissive: k === 'hyper' ? '#1f9a0a' : '#000', emissiveIntensity: 0.7 }), box = (w: number, h: number, d: number, x: number, y: number, z: number, r = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.x = r; g.add(b); return b }
  if (k === 'lip') box(1.36, 0.05, 0.24, 0, 0.7, 1.66, -0.32)
  else if (k === 'rocket') for (const s of [-1, 1]) { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.2, 0.72, 4), m); f.scale.set(0.24, 1, 1.5); f.position.set(s * 0.6, 0.98, 1.5); f.rotation.x = 0.42; g.add(f) }
  else { const y = k === 'hyper' ? 1.14 : 1.04; for (const s of [-1, 1]) { box(0.05, y - 0.6, 0.16, s * 0.42, (y + 0.66) / 2, 1.5, 0.12); box(0.035, 0.2, 0.42, s * 0.88, y, 1.56) } box(1.76, 0.05, 0.36, 0, y, 1.56, -0.18); if (k === 'hyper') box(1.6, 0.04, 0.2, 0, y - 0.18, 1.5, -0.1) }
  return g
}
export function createCar(look: CarLook): Car {
  const g = new THREE.Group(), paint = new THREE.MeshPhysicalMaterial({ color: '#fff', metalness: 0.12, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 1.15 }), shell = new THREE.Mesh(body(), paint); shell.castShadow = true; g.add(shell)
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m }, k = dark()
  // canopy with a driver inside
  const glass = new THREE.MeshPhysicalMaterial({ color: '#0a1626', metalness: 0, roughness: 0.04, transparent: true, opacity: 0.66, envMapIntensity: 1.5, clearcoat: 1 }), can = add(new THREE.SphereGeometry(1, 24, 10, 0, Math.PI * 2, 0, Math.PI / 2), glass, 0, 0.55, 0.12); can.scale.set(0.6, 0.46, 1.12); can.renderOrder = 2
  const roof = add(new THREE.SphereGeometry(1, 30, 10, 0, Math.PI * 2, 0, Math.PI * 0.19), paint, 0, 0.55, 0.2); roof.scale.set(0.625, 0.482, 1.18);
  const hm = new THREE.MeshPhysicalMaterial({ color: look.helmet ?? '#f2efe8', roughness: 0.25, clearcoat: 1 }); add(new THREE.SphereGeometry(0.215, 20, 16), hm, 0, 0.75, 0.12); const vis = add(new THREE.SphereGeometry(0.222, 20, 10, Math.PI * 1.12, Math.PI * 0.76, Math.PI * 0.36, Math.PI * 0.26), new THREE.MeshStandardMaterial({ color: '#10141c', roughness: 0.1, metalness: 0.6 }), 0, 0.75, 0.12); vis.rotation.y = 0
  const scoop = add(new THREE.CapsuleGeometry(0.1, 0.42, 4, 12), paint, 0, 0.95, 0.52, Math.PI / 2 + 0.24); scoop.scale.set(1.25, 1, 0.7); add(new THREE.CircleGeometry(0.075, 16), new THREE.MeshBasicMaterial({ color: '#0a0a0c' }), 0, 1.0, 0.2, 0, Math.PI)
  const split = add(new THREE.CylinderGeometry(0.95, 0.98, 0.04, 30, 1, false, Math.PI * 0.62, Math.PI * 0.76), k, 0, 0.12, -1.02); split.scale.z = 0.98; split.scale.x = 0.92; add(new THREE.BoxGeometry(1.4, 0.2, 0.14), k, 0, 0.32, 1.83); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(0.1, 0.08, 1.35), k, s * 0.84, 0.14, 0, 0, s * -0.02); const v = add(new THREE.CapsuleGeometry(0.085, 0.34, 4, 10), k, s * 0.83, 0.42, 0.42, Math.PI / 2, 0, 0); v.scale.set(0.5, 1, 1.1) } for (const i of [-2, -1, 0, 1, 2]) add(new THREE.BoxGeometry(0.03, 0.15, 0.2), k, i * 0.26, 0.24, 1.88)
  const hl = new THREE.MeshStandardMaterial({ color: '#fffbe0', emissive: '#fff0b0', emissiveIntensity: 1.7 }), tl = new THREE.MeshStandardMaterial({ color: '#ff2a1a', emissive: '#ff1a0a', emissiveIntensity: 1.9 }); for (const s of [-1, 1]) { const h = add(new THREE.SphereGeometry(0.13, 14, 8), hl, s * 0.56, 0.505, -1.47, 0.62, s * -0.2, s * -0.12); h.scale.set(1.15, 0.3, 1.1); add(new THREE.CylinderGeometry(0.085, 0.1, 0.16, 14), new THREE.MeshStandardMaterial({ color: '#c8ccd4', metalness: 0.95, roughness: 0.2 }), s * 0.22, 0.34, 1.9, Math.PI / 2) } add(new THREE.BoxGeometry(1.24, 0.06, 0.05), tl, 0, 0.52, 1.865); for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.2, 0.11, 0.05), tl, s * 0.55, 0.52, 1.868)
  const spots: [number, number][] = [[-0.84, -1.12], [0.84, -1.12], [-0.87, 1.13], [0.87, 1.13]], wheels: THREE.Group[] = [], arch = new THREE.MeshBasicMaterial({ color: '#08080a' })
  for (const [x, z] of spots) { const a = add(new THREE.CircleGeometry(0.405, 30), arch, Math.sign(x) * (z < 0 ? 0.972 : 1.008), 0.37, z, 0, (Math.sign(x) * Math.PI) / 2); a.scale.y = 1 }
  const flames: THREE.Mesh[] = []; for (const s of [-1, 1]) for (const [c, r, l] of [['#ff7a18', 0.13, 1.5], ['#fff0a0', 0.07, 0.95]] as const) { const f = new THREE.Mesh(new THREE.ConeGeometry(r, l, 12, 1, true), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); f.geometry.translate(0, l / 2, 0); f.rotation.x = Math.PI / 2; f.position.set(s * 0.22, 0.34, 1.96); f.visible = false; g.add(f); flames.push(f) }
  let wing = new THREE.Group(), kind = '', wing0 = '', skin = '', spin = 0
  const repaint = (l: CarLook) => {
    const key = `${l.color}|${l.pattern}|${l.number}`; if (key !== skin) { skin = key; paint.map?.dispose(); const t = new THREE.CanvasTexture(paintLivery(l)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; paint.map = t; paint.needsUpdate = true }
    if (l.helmet) hm.color.set(l.helmet); if (`${l.spoiler}${l.color}` !== wing0) { wing0 = `${l.spoiler}${l.color}`; g.remove(wing); wing = spoiler(l.spoiler, l.color); g.add(wing) }
    const wk = `${l.wheels}${l.missingWheel}`; if (wk !== kind) { kind = wk; wheels.forEach((w) => g.remove(w)); wheels.length = 0; spots.forEach(([x, z], i) => { const w = new THREE.Group(), r = wheel(l.wheels); w.add(r); w.position.set(x * 1.03, 0.37, z); if (l.missingWheel && i === 0) w.visible = false; g.add(w); wheels.push(w) }) }
  }
  repaint(look)
  return { group: g, wheels, flames, repaint, tick: (dt, speed, steer, boost) => { spin -= speed * dt * 0.9; wheels.forEach((w, i) => { w.children[0].rotation.x = spin; if (i < 2) w.rotation.y = -steer * 0.38 }); flames.forEach((f, i) => { f.visible = boost > 0.02; f.scale.set(1, boost * (0.8 + Math.random() * 0.5) * (i % 2 ? 1 : 1.1), 1) }) } }
}
/** Soft-box studio used for reflections on paint and chrome. */
export function studioEnv(r: THREE.WebGLRenderer, warm = true): THREE.Texture {
  const s = new THREE.Scene(), p = new THREE.PMREMGenerator(r); s.background = new THREE.Color(warm ? '#2c1c12' : '#101a30'); const b = (w: number, h: number, x: number, y: number, z: number, c: string, i: number) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m) }
  b(9, 4, 0, 9, 0, '#fff4dc', 3.6); b(3, 8, -9, 3, 2, warm ? '#ffb060' : '#6aa8ff', 3); b(3, 8, 9, 3, -2, '#ffe0b0', 3.4); b(12, 2, 0, 3, -10, '#ffd090', 2.2); b(12, 2, 0, 3, 10, '#a8c8ff', 1.6); b(26, 26, 0, -6, 0, warm ? '#3a2616' : '#1a2238', 1)
  const t = p.fromScene(s, 0.035).texture; p.dispose(); return t
}
