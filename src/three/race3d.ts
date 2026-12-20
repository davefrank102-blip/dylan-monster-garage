import * as THREE from 'three'
import type { RaceConfig, RaceInput, RaceState } from '../game/raceLogic'
import { TRACKS, collectStar, createRaceState, hitHazard, stepRace } from '../game/raceLogic'
import { DEFAULT_CAR } from '../game/defaults'
import { createSupercar3D, type Supercar3D } from './supercar'
import { createTrackLayout, frameAt, type TrackFeature } from './tracks'
import { createBoostPad, createFlameStar, createGantry, createRamp, createTrackMesh } from './trackMesh'
import { createArena, createConfetti } from './arena'
import { animateHazard, createCrusher, createShark, createTrex } from './hazards'
import { disposeScene } from './dispose'

export interface RaceEngineHandle {
  stop: () => void
  setInput: (input: Partial<RaceInput>) => void
  getState: () => RaceState
}

interface PlacedFeature {
  feature: TrackFeature
  object: THREE.Object3D
  taken: boolean
}

const RIVAL_CARS: Record<string, typeof DEFAULT_CAR> = {
  Bolt: { bodyColor: 'pearl-white', pattern: 'stripes', number: '2', spoiler: 'lip', wheels: 'chrome' },
  Ziggy: { bodyColor: 'neon-lime', pattern: 'lightning', number: '5', spoiler: 'gt', wheels: 'neon' },
  Viper: { bodyColor: 'midnight-black', pattern: 'flames', number: '1', spoiler: 'hyper', wheels: 'gold' },
}

function placeOnTrack(
  obj: THREE.Object3D,
  layout: ReturnType<typeof createTrackLayout>,
  t: number,
  lateral: number,
  height: number,
  tilt = 0,
): void {
  const { position, tangent, normal, binormal } = frameAt(layout, t)
  const pos = position
    .clone()
    .add(binormal.clone().multiplyScalar(lateral))
    .add(normal.clone().multiplyScalar(height))
  obj.position.copy(pos)
  const look = pos.clone().add(tangent)
  obj.up.copy(normal)
  obj.lookAt(look)
  obj.rotateY(Math.PI)
  obj.rotateZ(tilt)
}

export function startRaceEngine(
  canvas: HTMLCanvasElement,
  config: RaceConfig,
  onState: (state: RaceState) => void,
  onEvent: (kind: string, state: RaceState) => void,
): RaceEngineHandle {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.shadowMap.enabled = true
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.42

  const scene = new THREE.Scene()
  scene.background = new THREE.Color('#7ec8ff')
  scene.fog = new THREE.Fog('#ffd27a', 90, 240)

  const camera = new THREE.PerspectiveCamera(58, 1, 0.1, 280)
  scene.add(new THREE.HemisphereLight('#c8e8ff', '#ffcc77', 1.7))
  scene.add(new THREE.AmbientLight('#fff1c8', 0.55))
  const sun = new THREE.DirectionalLight('#fff6d8', 2.8)
  sun.position.set(24, 46, 12)
  sun.castShadow = true
  scene.add(sun)
  const rim = new THREE.DirectionalLight('#ffd27a', 1.35)
  rim.position.set(-18, 12, -22)
  scene.add(rim)
  scene.add(createArena())

  const layout = createTrackLayout(config.track)
  scene.add(createTrackMesh(layout))

  const gantry = createGantry()
  placeOnTrack(gantry, layout, 0, 0, 0)
  scene.add(gantry)

  const info = TRACKS[config.track]
  let state = createRaceState(config)
  let input: RaceInput = { left: false, right: false, turbo: false, jump: false }
  let running = true
  let raf = 0
  let last = performance.now()
  let lastCountdownSpoken = 4
  let fovKick = 0
  let bounce = 0
  const hitCooldown = new Set<string>()

  const playerCar = createSupercar3D(config.car, config.upgrades)
  playerCar.group.scale.setScalar(1.18)
  scene.add(playerCar.group)

  const rivals: { car: Supercar3D; name: string }[] = state.rivals.map((r) => {
    const car = createSupercar3D(RIVAL_CARS[r.name] ?? DEFAULT_CAR, config.upgrades)
    car.group.scale.setScalar(1.12)
    scene.add(car.group)
    return { car, name: r.name }
  })

  const placed: PlacedFeature[] = layout.features.map((feature) => {
    let object: THREE.Object3D
    if (feature.kind === 'boost') object = createBoostPad()
    else if (feature.kind === 'ramp') object = createRamp()
    else if (feature.kind === 'star') object = createFlameStar()
    else if (feature.kind === 'trex') object = createTrex()
    else if (feature.kind === 'shark') object = createShark()
    else object = createCrusher()
    const height = feature.kind === 'star' ? 1.35 : feature.kind === 'trex' || feature.kind === 'shark' || feature.kind === 'crusher' ? 0 : 0.08
    const lateral = feature.kind === 'trex' ? 3.4 : feature.kind === 'shark' ? 0 : 0
    placeOnTrack(object, layout, feature.t, lateral, height)
    scene.add(object)
    return { feature, object, taken: false }
  })

  const confetti = createConfetti()
  scene.add(confetti)

  const sparks = new THREE.Points(
    new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(new Float32Array(90), 3)),
    new THREE.PointsMaterial({ color: '#ffe566', size: 0.18, transparent: true, opacity: 0 }),
  )
  scene.add(sparks)
  let sparkLife = 0

  const rescueBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.55, 10, 10, 1, true),
    new THREE.MeshBasicMaterial({ color: '#39ff14', transparent: true, opacity: 0.35, side: THREE.DoubleSide }),
  )
  rescueBeam.visible = false
  scene.add(rescueBeam)

  const resize = () => {
    const parent = canvas.parentElement
    const w = parent?.clientWidth || 960
    const h = parent?.clientHeight || 540
    renderer.setSize(w, h, false)
    camera.aspect = w / Math.max(1, h)
    camera.updateProjectionMatrix()
  }
  resize()
  window.addEventListener('resize', resize)

  const lapT = (z: number) => ((z % info.length) / info.length + 1) % 1

  const burstSparks = (origin: THREE.Vector3) => {
    sparkLife = 1
    const arr = sparks.geometry.attributes.position.array as Float32Array
    for (let i = 0; i < 30; i += 1) {
      arr[i * 3] = origin.x + (Math.random() - 0.5) * 1.6
      arr[i * 3 + 1] = origin.y + Math.random() * 1.2
      arr[i * 3 + 2] = origin.z + (Math.random() - 0.5) * 1.6
    }
    sparks.geometry.attributes.position.needsUpdate = true
  }

  const tick = (now: number) => {
    if (!running) return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    const prev = state
    state = stepRace(state, config, input, dt)

    if (!state.started && Math.ceil(state.countdown) !== lastCountdownSpoken) {
      lastCountdownSpoken = Math.ceil(state.countdown)
      onEvent('countdown', state)
    }
    if (!prev.started && state.started) onEvent('go', state)

    const t = lapT(state.player.z)
    for (const item of placed) {
      const dtFeat = Math.abs(t - item.feature.t)
      const near = dtFeat < 0.018 || dtFeat > 0.982
      const key = `${Math.floor(state.player.z / info.length)}-${item.feature.kind}-${item.feature.t}`
      if (!near || hitCooldown.has(key)) continue
      if (item.feature.kind === 'star' && !item.taken) {
        hitCooldown.add(key)
        item.taken = true
        item.object.visible = false
        state = collectStar(state)
        burstSparks(playerCar.group.position)
        onEvent('star', state)
      } else if (item.feature.kind === 'boost') {
        hitCooldown.add(key)
        state = { ...state, boost: Math.min(1, state.boost + 0.3), lastCallout: 'Turbo boost!' }
        fovKick = 10
        onEvent('boost', state)
      } else if (item.feature.kind === 'ramp' && !state.jumping) {
        hitCooldown.add(key)
        state = { ...state, jumping: true, jumpHeight: 0.01 }
      } else if (
        (item.feature.kind === 'trex' || item.feature.kind === 'shark' || item.feature.kind === 'crusher') &&
        Math.abs(state.player.x) < 0.85
      ) {
        hitCooldown.add(key)
        state = hitHazard(state, item.feature.kind)
        bounce = 1
        onEvent('hazard', state)
      }
    }

    if (!prev.finished && state.finished) {
      onEvent('finish', state)
      const mat = confetti.material as THREE.PointsMaterial
      mat.opacity = 0.95
    }

    const time = now / 1000
    const jumpY = state.jumping ? Math.sin(state.jumpHeight * Math.PI) * 2.4 : 0
    const bounceY = bounce > 0 ? Math.sin(bounce * Math.PI) * 0.8 : 0
    bounce = Math.max(0, bounce - dt * 2.4)
    const tilt = THREE.MathUtils.clamp(-((input.left ? -1 : 0) + (input.right ? 1 : 0)) * 0.28 - state.player.x * 0.12, -0.4, 0.4)
    placeOnTrack(playerCar.group, layout, t, state.player.x * 1.35, 0.42 + jumpY + bounceY, tilt)
    if (state.flipped && state.jumping) {
      playerCar.group.rotateZ(state.jumpHeight * Math.PI * 2)
    }
    const boosting = input.turbo && state.boost > 0
    playerCar.update(config.car, config.upgrades, time, boosting || fovKick > 0, state.player.speed)

    state.rivals.forEach((rival, i) => {
      const car = rivals[i]?.car
      if (!car) return
      placeOnTrack(car.group, layout, lapT(rival.z), rival.x * 1.2, 0.42)
      car.update(RIVAL_CARS[rival.name] ?? DEFAULT_CAR, config.upgrades, time, true, rival.speed)
    })

    for (const item of placed) {
      if (item.feature.kind === 'star' && item.object.visible) {
        item.object.rotation.y += dt * 2.4
        item.object.position.y += Math.sin(time * 3 + item.feature.t * 10) * 0.004
      }
      if (item.feature.kind === 'boost') {
        item.object.children.forEach((child, idx) => {
          child.position.y = 0.08 + Math.sin(time * 8 + idx) * 0.04
        })
      }
      if (item.feature.kind === 'trex' || item.feature.kind === 'shark' || item.feature.kind === 'crusher') {
        animateHazard(item.object as THREE.Group, time)
      }
    }

    const carUp = new THREE.Vector3(0, 1, 0).applyQuaternion(playerCar.group.quaternion).normalize()
    const carBack = new THREE.Vector3(0, 0, 1).applyQuaternion(playerCar.group.quaternion).normalize()
    const carForward = carBack.clone().negate()
    const camPos = playerCar.group.position
      .clone()
      .add(carBack.multiplyScalar(8.6))
      .add(carUp.clone().multiplyScalar(3.15 + jumpY * 0.25))
    if (camera.position.distanceTo(camPos) > 14) camera.position.copy(camPos)
    else camera.position.lerp(camPos, 0.2)
    camera.up.copy(carUp)
    const lookAt = playerCar.group.position
      .clone()
      .add(carForward.multiplyScalar(10))
      .add(carUp.clone().multiplyScalar(0.55))
    camera.lookAt(lookAt)
    fovKick = Math.max(0, fovKick - dt * 18)
    camera.fov = 62 + fovKick + (boosting ? 6 : 0)
    camera.updateProjectionMatrix()

    rescueBeam.visible = state.rescue
    if (state.rescue) {
      rescueBeam.position.copy(playerCar.group.position)
      rescueBeam.position.y += 5
    }

    if (sparkLife > 0) {
      sparkLife -= dt * 1.8
      ;(sparks.material as THREE.PointsMaterial).opacity = Math.max(0, sparkLife)
    }

    if (state.finished) {
      const arr = confetti.geometry.attributes.position.array as Float32Array
      for (let i = 0; i < arr.length / 3; i += 1) {
        arr[i * 3 + 1] -= dt * (2 + (i % 5))
        if (arr[i * 3 + 1] < 0) arr[i * 3 + 1] = 10
      }
      confetti.geometry.attributes.position.needsUpdate = true
      confetti.position.copy(playerCar.group.position)
    }

    renderer.render(scene, camera)
    onState(state)
    raf = requestAnimationFrame(tick)
  }

  raf = requestAnimationFrame(tick)

  return {
    stop: () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      playerCar.dispose()
      for (const rival of rivals) rival.car.dispose()
      disposeScene(scene, renderer)
    },
    setInput: (partial) => {
      input = { ...input, ...partial }
    },
    getState: () => state,
  }
}
