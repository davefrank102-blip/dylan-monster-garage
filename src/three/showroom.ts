import * as THREE from 'three'
import type { CarCustomization, Upgrades } from '../types'
import { EMPTY_UPGRADES } from '../game/defaults'
import { assetUrl } from '../data/rooms'
import { createSupercar3D, type Supercar3D } from './supercar'
import { disposeScene } from './dispose'

export interface ShowroomHandle {
  setCar: (car: CarCustomization, upgrades?: Upgrades) => void
  burst: () => void
  stop: () => void
}

export function startShowroom(canvas: HTMLCanvasElement, car: CarCustomization, upgrades: Upgrades = EMPTY_UPGRADES): ShowroomHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.45
  renderer.setClearColor(0x000000, 0)

  const scene = new THREE.Scene()
  const loader = new THREE.TextureLoader()
  loader.load(assetUrl('art/bg-paint-turbo-bay.webp'), (tex) => {
    tex.colorSpace = THREE.SRGBColorSpace
    scene.background = tex
  })

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 80)
  camera.position.set(4.6, 1.85, 5.4)

  scene.add(new THREE.HemisphereLight('#fff1d0', '#6a4a28', 1.35))
  scene.add(new THREE.AmbientLight('#ffe6b8', 0.55))
  const key = new THREE.DirectionalLight('#fff4d6', 2.6)
  key.position.set(5, 9, 4)
  key.castShadow = true
  scene.add(key)
  const fill = new THREE.DirectionalLight('#9ad8ff', 1.15)
  fill.position.set(-6, 3, 2)
  scene.add(fill)
  const rim = new THREE.DirectionalLight('#ffb15a', 1.4)
  rim.position.set(-2, 4, -6)
  scene.add(rim)
  const spark = new THREE.PointLight('#ffe566', 18, 12)
  spark.position.set(0, 3.2, 0)
  scene.add(spark)

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(6.5, 48),
    new THREE.MeshStandardMaterial({ color: '#c9a24a', metalness: 0.82, roughness: 0.22 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.receiveShadow = true
  scene.add(floor)

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(2.55, 0.1, 12, 56),
    new THREE.MeshStandardMaterial({ color: '#ffe08a', emissive: '#e0b000', emissiveIntensity: 0.85, metalness: 0.9, roughness: 0.18 }),
  )
  ring.rotation.x = Math.PI / 2
  ring.position.y = 0.05
  scene.add(ring)

  const turntable = new THREE.Group()
  scene.add(turntable)
  const supercar: Supercar3D = createSupercar3D(car, upgrades)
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
  let yaw = 0.85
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
    if (auto) yaw += 0.007
    turntable.rotation.y = yaw
    supercar.update(currentCar, currentUpgrades, t, false, 8)
    camera.lookAt(0, 0.48, 0)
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
