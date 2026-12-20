import * as THREE from 'three'
import type { CarCustomization, Upgrades } from '../types'
import { wheelHex } from '../game/defaults'
import { createLiveryTexture, liveryKey } from './livery'
import { disposeObject } from './dispose'

export interface Supercar3D {
  group: THREE.Group
  update: (car: CarCustomization, upgrades: Upgrades, time: number, boosting: boolean, speed?: number) => void
  dispose: () => void
}

function physical(color: string, extras: THREE.MeshPhysicalMaterialParameters = {}): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness: 0.58,
    roughness: 0.2,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    ...extras,
  })
}

function bodyGeometry(): THREE.ExtrudeGeometry {
  const s = new THREE.Shape()
  s.moveTo(-1.28, 0.2)
  s.lineTo(1.18, 0.16)
  s.quadraticCurveTo(1.48, 0.18, 1.52, 0.3)
  s.lineTo(1.22, 0.4)
  s.quadraticCurveTo(0.7, 0.5, 0.28, 0.52)
  s.lineTo(-0.05, 0.78)
  s.quadraticCurveTo(-0.28, 0.9, -0.62, 0.86)
  s.lineTo(-0.95, 0.58)
  s.lineTo(-1.22, 0.46)
  s.lineTo(-1.32, 0.28)
  s.closePath()
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.42,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.07,
    bevelSegments: 3,
    curveSegments: 10,
  })
  geo.translate(0, 0, -0.71)
  geo.rotateY(Math.PI / 2)
  return geo
}

function makeWheel(kind: CarCustomization['wheels']): THREE.Group {
  const wheel = new THREE.Group()
  const rubber = new THREE.Mesh(
    new THREE.CylinderGeometry(0.33, 0.33, 0.22, 20),
    new THREE.MeshStandardMaterial({ color: '#2a2a2a', roughness: 0.55, metalness: 0.18 }),
  )
  rubber.rotation.z = Math.PI / 2
  wheel.add(rubber)

  const rimColor = wheelHex(kind)
  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.2, 0.2, 0.24, kind === 'turbo' ? 20 : 14),
    physical(rimColor, {
      metalness: 0.92,
      roughness: 0.16,
      emissive: kind === 'neon' ? rimColor : '#000000',
      emissiveIntensity: kind === 'neon' ? 0.5 : 0,
    }),
  )
  rim.rotation.z = Math.PI / 2
  wheel.add(rim)

  const spokeCount = kind === 'chrome' ? 5 : kind === 'orange' ? 6 : kind === 'gold' ? 8 : kind === 'neon' ? 4 : 12
  for (let i = 0; i < spokeCount; i += 1) {
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.2, kind === 'turbo' ? 0.035 : 0.045),
      physical(kind === 'turbo' ? '#9be7ff' : rimColor, { metalness: 0.88 }),
    )
    spoke.rotation.x = (i / spokeCount) * Math.PI * 2
    wheel.add(spoke)
  }
  if (kind === 'turbo') {
    const fan = new THREE.Mesh(
      new THREE.TorusGeometry(0.15, 0.022, 8, 18),
      physical('#7ad7ff', { emissive: '#3ecbff', emissiveIntensity: 0.7 }),
    )
    fan.rotation.y = Math.PI / 2
    wheel.add(fan)
  }
  return wheel
}

function makeSpoiler(kind: CarCustomization['spoiler']): THREE.Object3D | null {
  if (kind === 'none') return null
  const group = new THREE.Group()
  if (kind === 'lip') {
    const lip = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.05, 0.2), physical('#1a1a1a'))
    lip.position.set(0, 0.58, 1.22)
    group.add(lip)
  } else if (kind === 'gt') {
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.06), physical('#222'))
    const postR = postL.clone()
    postL.position.set(-0.4, 0.7, 1.16)
    postR.position.set(0.4, 0.7, 1.16)
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.05, 0.3), physical('#111'))
    wing.position.set(0, 0.88, 1.16)
    group.add(postL, postR, wing)
  } else if (kind === 'rocket') {
    const finL = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.52, 8), physical('#d9dee8', { metalness: 0.9 }))
    const finR = finL.clone()
    finL.rotation.x = Math.PI / 2
    finR.rotation.x = Math.PI / 2
    finL.position.set(-0.36, 0.72, 1.26)
    finR.position.set(0.36, 0.72, 1.26)
    group.add(finL, finR)
  } else {
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.06), physical('#222'))
    const postR = postL.clone()
    postL.position.set(-0.44, 0.72, 1.18)
    postR.position.set(0.44, 0.72, 1.18)
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.06, 0.32),
      physical('#39ff14', { emissive: '#39ff14', emissiveIntensity: 0.9 }),
    )
    wing.position.set(0, 0.92, 1.18)
    group.add(postL, postR, wing)
  }
  return group
}

function flameCone(color: string): THREE.Mesh {
  const mesh = new THREE.Mesh(
    new THREE.ConeGeometry(0.1, 0.72, 10, 1, true),
    new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  )
  mesh.rotation.x = Math.PI / 2
  return mesh
}

export function createSupercar3D(car: CarCustomization, upgrades: Upgrades): Supercar3D {
  const group = new THREE.Group()
  group.name = 'Supercar3D'
  let currentKey = liveryKey(car)
  let livery = createLiveryTexture(car)
  const bodyMat = physical('#ffffff', { map: livery })

  const hull = new THREE.Mesh(bodyGeometry(), bodyMat)
  hull.castShadow = true
  group.add(hull)

  const skirt = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 2.2), physical('#111111', { metalness: 0.4 }))
  skirt.position.set(0, 0.18, 0.02)
  group.add(skirt)

  const cabin = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({
      color: '#132033',
      metalness: 0.15,
      roughness: 0.05,
      transmission: 0.42,
      transparent: true,
      opacity: 0.78,
      clearcoat: 1,
    }),
  )
  cabin.scale.set(1.05, 0.62, 1.25)
  cabin.position.set(0, 0.56, -0.08)
  group.add(cabin)

  const splitter = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.04, 0.26), physical('#111'))
  splitter.position.set(0, 0.16, -1.42)
  group.add(splitter)

  const diffuser = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.1, 0.24), physical('#1a1a1a'))
  diffuser.position.set(0, 0.22, 1.28)
  group.add(diffuser)

  const headMat = new THREE.MeshStandardMaterial({ color: '#e8f6ff', emissive: '#9ad8ff', emissiveIntensity: 2.4 })
  const headL = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.07, 0.08), headMat)
  const headR = headL.clone()
  headL.position.set(-0.4, 0.34, -1.46)
  headR.position.set(0.4, 0.34, -1.46)
  group.add(headL, headR)

  const tailMat = new THREE.MeshStandardMaterial({ color: '#ff3b30', emissive: '#ff2a1a', emissiveIntensity: 2 })
  const tailL = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.05), tailMat)
  const tailR = tailL.clone()
  tailL.position.set(-0.42, 0.4, 1.3)
  tailR.position.set(0.42, 0.4, 1.3)
  group.add(tailL, tailR)

  const exhaustL = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.16, 12), physical('#bbb', { metalness: 0.95 }))
  const exhaustR = exhaustL.clone()
  exhaustL.rotation.x = Math.PI / 2
  exhaustR.rotation.x = Math.PI / 2
  exhaustL.position.set(-0.26, 0.26, 1.38)
  exhaustR.position.set(0.26, 0.26, 1.38)
  group.add(exhaustL, exhaustR)

  const flameL = flameCone('#4dc3ff')
  const flameR = flameCone('#ff7a18')
  flameL.position.set(-0.26, 0.26, 1.74)
  flameR.position.set(0.26, 0.26, 1.74)
  group.add(flameL, flameR)

  const wheels: THREE.Group[] = []
  const wheelSlots: [number, number][] = [
    [-0.74, -0.82],
    [0.74, -0.82],
    [-0.74, 0.86],
    [0.74, 0.86],
  ]
  for (const [x, z] of wheelSlots) {
    const wheel = makeWheel(car.wheels)
    wheel.position.set(x, 0.33, z)
    group.add(wheel)
    wheels.push(wheel)
  }

  let spoiler = makeSpoiler(car.spoiler)
  if (spoiler) group.add(spoiler)

  const wingL = new THREE.Mesh(
    new THREE.BoxGeometry(0.08, 0.04, 0.48),
    physical('#7ad7ff', { emissive: '#3ecbff', emissiveIntensity: 0.45 }),
  )
  const wingR = wingL.clone()
  wingL.position.set(-0.9, 0.48, 0.1)
  wingR.position.set(0.9, 0.48, 0.1)
  wingL.visible = upgrades.stuntWings
  wingR.visible = upgrades.stuntWings
  group.add(wingL, wingR)

  const rebuildWheels = (kind: CarCustomization['wheels']) => {
    for (const wheel of wheels) {
      group.remove(wheel)
      disposeObject(wheel)
    }
    wheels.length = 0
    for (const [x, z] of wheelSlots) {
      const wheel = makeWheel(kind)
      wheel.position.set(x, 0.33, z)
      group.add(wheel)
      wheels.push(wheel)
    }
  }

  const update: Supercar3D['update'] = (nextCar, nextUpgrades, time, boosting, speed = 0) => {
    const key = liveryKey(nextCar)
    if (key !== currentKey) {
      currentKey = key
      livery.dispose()
      livery = createLiveryTexture(nextCar)
      bodyMat.map = livery
      bodyMat.needsUpdate = true
      if (spoiler) {
        group.remove(spoiler)
        disposeObject(spoiler)
      }
      spoiler = makeSpoiler(nextCar.spoiler)
      if (spoiler) group.add(spoiler)
      rebuildWheels(nextCar.wheels)
    }
    const spin = time * (2.4 + speed * 0.02)
    for (const wheel of wheels) wheel.rotation.x = spin
    const flame = boosting || nextUpgrades.turbo ? 1.2 + Math.sin(time * 28) * 0.2 : 0.5 + Math.sin(time * 16) * 0.08
    flameL.scale.set(1, flame, 1)
    flameR.scale.set(1, flame * 1.05, 1)
    wingL.visible = nextUpgrades.stuntWings
    wingR.visible = nextUpgrades.stuntWings
  }

  update(car, upgrades, 0, false, 0)

  return {
    group,
    update,
    dispose: () => {
      disposeObject(group)
    },
  }
}
