import * as THREE from 'three'
import type { CarCustomization, Upgrades } from '../types'
import { EMPTY_UPGRADES } from '../game/defaults'
import { createSupercar3D, type Supercar3D } from './supercar'
import { disposeScene } from './dispose'

export interface ShowroomHandle {
  setCar: (car: CarCustomization, upgrades?: Upgrades) => void
  burst: () => void
  stop: () => void
}

export function startShowroom(canvas: HTMLCanvasElement, car: CarCustomization, upgrades: Upgrades = EMPTY_UPGRADES): ShowroomHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#140c08')
  scene.fog = new THREE.Fog('#140c08', 10, 28)

  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80)
  camera.position.set(4.2, 1.7, -3.6)

  scene.add(new THREE.AmbientLight('#ffd7a8', 0.75))
  const key = new THREE.SpotLight('#fff1d0', 70, 30, 0.55, 0.35, 1)
  key.position.set(4, 8, 3)
  key.castShadow = true
  scene.add(key)
  const rim = new THREE.PointLight('#ff7a18', 18, 16)
  rim.position.set(-4, 3, -2)
  scene.add(rim)
  const fill = new THREE.PointLight('#7ad7ff', 10, 14)
  fill.position.set(2, 2, -4)
  scene.add(fill)

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(6.5, 48),
    new THREE.MeshStandardMaterial({ color: '#2a1a12', metalness: 0.4, roughness: 0.45 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.4, 0.08, 10, 48),
    new THREE.MeshStandardMaterial({ color: '#e0b000', emissive: '#e0b000', emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.25 }),
  )
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.04
  scene.add(ring)

  const turntable = new THREE.Group()
  scene.add(turntable)
  let supercar: Supercar3D = createSupercar3D(car, upgrades)
  turntable.add(supercar.group)

  const sparkles = new THREE.Points(
    new THREE.BufferGeometry(),
    new THREE.PointsMaterial({ color: '#ffe566', size: 0.08, transparent: true, opacity: 0 }),
  )
  const sparklePos = new Float32Array(60 * 3)
  sparkles.geometry.setAttribute('position', new THREE.BufferAttribute(sparklePos, 3))
  scene.add(sparkles)
  let sparkleLife = 0

  let dragging = false
  let lastX = 0
  let yaw = 0.6
  let auto = true
  let raf = 0
  let running = true
  const clock = new THREE.Clock()
  let currentCar = car
  let currentUpgrades = upgrades

  const resize = () => {
    const parent = canvas.parentElement
    const w = parent?.clientWidth || 640
    const h = parent?.clientHeight || 420
    renderer.setSize(w, h, false)
    camera.aspect = w / Math.max(1, h)
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  const onDown = (e: PointerEvent) => {
    dragging = true
    auto = false
    lastX = e.clientX
    canvas.setPointerCapture(e.pointerId)
  }
  const onMove = (e: PointerEvent) => {
    if (!dragging) return
    yaw += (e.clientX - lastX) * 0.01
    lastX = e.clientX
  }
  const onUp = () => {
    dragging = false
    window.setTimeout(() => {
      auto = true
    }, 1600)
  }
  canvas.addEventListener('pointerdown', onDown)
  canvas.addEventListener('pointermove', onMove)
  canvas.addEventListener('pointerup', onUp)
  canvas.addEventListener('pointerleave', onUp)

  const tick = () => {
    if (!running) return
    const t = clock.getElapsedTime()
    if (auto) yaw += 0.008
    turntable.rotation.y = yaw
    supercar.update(currentCar, currentUpgrades, t, false, 8)
    camera.lookAt(0, 0.42, 0)
    if (sparkleLife > 0) {
      sparkleLife -= 0.03
      const mat = sparkles.material as THREE.PointsMaterial
      mat.opacity = Math.max(0, sparkleLife)
      sparkles.rotation.y += 0.08
    }
    renderer.render(scene, camera)
    raf = requestAnimationFrame(tick)
  }
  raf = requestAnimationFrame(tick)

  return {
    setCar: (next, nextUpgrades = currentUpgrades) => {
      currentCar = next
      currentUpgrades = nextUpgrades
    },
    burst: () => {
      sparkleLife = 1
      for (let i = 0; i < 60; i += 1) {
        sparklePos[i * 3] = (Math.random() - 0.5) * 2.4
        sparklePos[i * 3 + 1] = 0.3 + Math.random() * 1.4
        sparklePos[i * 3 + 2] = (Math.random() - 0.5) * 2.4
      }
      sparkles.geometry.attributes.position.needsUpdate = true
    },
    stop: () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointerleave', onUp)
      supercar.dispose()
      disposeScene(scene, renderer)
    },
  }
}
