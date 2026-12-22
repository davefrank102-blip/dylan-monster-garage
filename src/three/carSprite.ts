import * as THREE from 'three'
import type { CarCustomization } from '../types'
import { createCar, lookOf, studioEnv } from './car'
import { disposeScene } from './dispose'

const shot = () => { const c = new THREE.PerspectiveCamera(15, 2, 0.1, 60); c.position.set(-6.4, 3.1, -9.4); c.lookAt(0, 0.36, 0); c.updateMatrixWorld(); return c }
/** Where the missing wheel belongs in that picture: [x, y, diameter] as fractions of its width and height. */
export function wheelSpot(): [number, number, number] { const c = shot(), a = new THREE.Vector3(-0.92, 0.37, -1.12).project(c), b = new THREE.Vector3(-0.92, 0.76, -1.12).project(c); return [(a.x + 1) / 2, (1 - a.y) / 2, Math.abs(b.y - a.y)] }

/** A still of the player's own car, lit to sit inside the painted rooms. */
export async function carSprite(car: CarCustomization, missingWheel = false): Promise<HTMLCanvasElement> {
  const out = document.createElement('canvas'); out.width = 800; out.height = 400
  try {
    const gl = document.createElement('canvas'), r = new THREE.WebGLRenderer({ canvas: gl, alpha: true, antialias: true, preserveDrawingBuffer: true }); r.setSize(800, 400, false); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05
    const s = new THREE.Scene(), c = shot(); s.environment = studioEnv(r); const k = new THREE.DirectionalLight('#ffe2b0', 2.6); k.position.set(-3, 8, -2); s.add(k, new THREE.HemisphereLight('#ffd9a0', '#3a2412', 0.7))
    const m = createCar(lookOf(car, undefined, missingWheel)); if (missingWheel) m.group.rotation.z = 0.05; s.add(m.group); r.render(s, c); const x = out.getContext('2d')!; x.drawImage(gl, 0, 0); disposeScene(s, r)
  } catch { /* no WebGL2: the room simply shows an empty lift */ }
  return out
}
