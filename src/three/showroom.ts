import * as THREE from 'three'
import type { CarCustomization, RacerAppearance } from '../types'
import { createCar, lookOf, studioEnv } from './car'
import { disposeScene } from './dispose'

export interface ShowroomHandle { setCar: (c: CarCustomization) => void; stop: () => void }
/** The lift in the Paint Bay: the car turns slowly, spins with a drag, and hops when it gets something new. */
export function startShowroom(canvas: HTMLCanvasElement, car: CarCustomization, racer: RacerAppearance): ShowroomHandle {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); r.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); r.setClearColor(0, 0); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 80); s.environment = studioEnv(r); const key = new THREE.DirectionalLight('#ffe6bc', 2.7); key.position.set(3, 8, 4); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); s.add(key, new THREE.HemisphereLight('#ffdfae', '#3a2412', 0.8))
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(2.7, 2.85, 0.22, 56), new THREE.MeshStandardMaterial({ color: '#3b3f48', metalness: 0.8, roughness: 0.38 })); plate.position.y = -0.12; plate.receiveShadow = true; const ring = new THREE.Mesh(new THREE.TorusGeometry(2.76, 0.055, 10, 72), new THREE.MeshStandardMaterial({ color: '#ffb81c', emissive: '#ff8a00', emissiveIntensity: 1.1 })); ring.rotation.x = Math.PI / 2; s.add(plate, ring)
  const m = createCar(lookOf(car, racer)); m.group.traverse((o) => { o.castShadow = true }); s.add(m.group); let yaw = 2.5, vel = 0.35, drag = false, lx = 0, raf = 0, hop = 0, last = performance.now()
  const down = (e: PointerEvent) => { drag = true; lx = e.clientX; canvas.setPointerCapture(e.pointerId) }, move = (e: PointerEvent) => { if (drag) { vel = (e.clientX - lx) * 0.6; yaw += (e.clientX - lx) * 0.011; lx = e.clientX } }, up = () => { drag = false }
  canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up)
  const tick = (n: number) => { raf = requestAnimationFrame(tick); const dt = Math.min(0.05, (n - last) / 1000); last = n; const w = canvas.clientWidth || 600, h = canvas.clientHeight || 400; if (canvas.width !== Math.round(w * r.getPixelRatio()) || canvas.height !== Math.round(h * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; const far = cam.aspect < 1.15 ? 1.15 / cam.aspect : 1; cam.position.set(0, 3.1 * far, 9.4 * far); cam.lookAt(0, 0.35, 0); cam.updateProjectionMatrix() }
    if (!drag) { yaw += vel * dt; vel += (0.35 - vel) * dt * 1.5 } hop = Math.max(0, hop - dt * 2.2); m.group.rotation.y = yaw; m.group.position.y = Math.sin(hop * Math.PI) * 0.45; m.group.scale.setScalar(1 + Math.sin(hop * Math.PI) * 0.05); m.tick(dt, hop > 0 ? 9 : 0, 0, 0); r.render(s, cam) }
  raf = requestAnimationFrame(tick)
  return { setCar: (c) => { m.repaint(lookOf(c, racer)); hop = 1 }, stop: () => { cancelAnimationFrame(raf); canvas.removeEventListener('pointerdown', down); canvas.removeEventListener('pointermove', move); canvas.removeEventListener('pointerup', up); canvas.removeEventListener('pointercancel', up); disposeScene(s, r) } }
}
