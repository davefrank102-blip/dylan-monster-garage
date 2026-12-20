import * as THREE from 'three'
import type { TrackLayout } from './tracks'
import { frameAt } from './tracks'

function laneTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.fillStyle = '#FF6B00'
    ctx.fillRect(0, 0, 256, 512)
    ctx.fillStyle = '#FF8811'
    for (let y = 0; y < 512; y += 32) ctx.fillRect(0, y, 256, 16)
    ctx.fillStyle = '#fff6d2'
    for (let y = 8; y < 512; y += 36) {
      ctx.beginPath()
      ctx.moveTo(128, y)
      ctx.lineTo(146, y + 16)
      ctx.lineTo(128, y + 12)
      ctx.lineTo(110, y + 16)
      ctx.closePath()
      ctx.fill()
    }
    ctx.fillStyle = '#ffe566'
    ctx.fillRect(16, 0, 12, 512)
    ctx.fillRect(228, 0, 12, 512)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(1, 40)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createTrackMesh(layout: TrackLayout): THREE.Group {
  const group = new THREE.Group()
  const segs = 360
  const half = 2.35
  const railH = 0.5
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []

  const ring: THREE.Vector3[][] = []
  for (let i = 0; i <= segs; i += 1) {
    const t = i / segs
    const { position, normal, binormal } = frameAt(layout, t)
    const left = position.clone().add(binormal.clone().multiplyScalar(-half)).add(normal.clone().multiplyScalar(0.04))
    const right = position.clone().add(binormal.clone().multiplyScalar(half)).add(normal.clone().multiplyScalar(0.04))
    const leftRail = left.clone().add(normal.clone().multiplyScalar(railH)).add(binormal.clone().multiplyScalar(-0.18))
    const rightRail = right.clone().add(normal.clone().multiplyScalar(railH)).add(binormal.clone().multiplyScalar(0.18))
    ring.push([left, right, leftRail, rightRail])
    positions.push(left.x, left.y, left.z, right.x, right.y, right.z)
    uvs.push(0, t * 40, 1, t * 40)
  }

  for (let i = 0; i < segs; i += 1) {
    const a = i * 2
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
  }

  const laneGeo = new THREE.BufferGeometry()
  laneGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  laneGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  laneGeo.setIndex(indices)
  laneGeo.computeVertexNormals()
  const lane = new THREE.Mesh(
    laneGeo,
    new THREE.MeshStandardMaterial({
      map: laneTexture(),
      color: '#FF8811',
      emissive: '#FF6B00',
      emissiveIntensity: 0.28,
      metalness: 0.22,
      roughness: 0.38,
    }),
  )
  lane.receiveShadow = true
  group.add(lane)

  const makeRail = (side: 'left' | 'right') => {
    const pts: number[] = []
    const idx: number[] = []
    for (let i = 0; i <= segs; i += 1) {
      const [left, right, leftRail, rightRail] = ring[i]
      const base = side === 'left' ? left : right
      const top = side === 'left' ? leftRail : rightRail
      pts.push(base.x, base.y, base.z, top.x, top.y, top.z)
    }
    for (let i = 0; i < segs; i += 1) {
      const a = i * 2
      idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
    geo.setIndex(idx)
    geo.computeVertexNormals()
    return new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color: '#ffb703',
        emissive: '#ff9a1a',
        emissiveIntensity: 1.15,
        metalness: 0.55,
        roughness: 0.18,
      }),
    )
  }
  group.add(makeRail('left'), makeRail('right'))
  return group
}

export function createBoostPad(): THREE.Group {
  const g = new THREE.Group()
  const mat = new THREE.MeshStandardMaterial({
    color: '#39ff14',
    emissive: '#39ff14',
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.9,
  })
  for (let i = 0; i < 4; i += 1) {
    const chev = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.05, 0.22), mat)
    chev.position.z = -0.45 + i * 0.32
    chev.rotation.x = -0.2
    g.add(chev)
  }
  return g
}

export function createRamp(): THREE.Mesh {
  const geo = new THREE.BoxGeometry(2.4, 0.18, 2.2)
  const mesh = new THREE.Mesh(
    geo,
    new THREE.MeshStandardMaterial({ color: '#ff9a3c', emissive: '#ff7a18', emissiveIntensity: 0.35 }),
  )
  mesh.rotation.x = -0.38
  return mesh
}

export function createFlameStar(): THREE.Group {
  const g = new THREE.Group()
  const star = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.42, 0),
    new THREE.MeshStandardMaterial({ color: '#ffe566', emissive: '#ffb703', emissiveIntensity: 1.2, metalness: 0.4, roughness: 0.2 }),
  )
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 12, 12),
    new THREE.MeshBasicMaterial({ color: '#ff7a18', transparent: true, opacity: 0.22 }),
  )
  g.add(star, glow)
  return g
}

export function createGantry(): THREE.Group {
  const g = new THREE.Group()
  const postMat = new THREE.MeshStandardMaterial({ color: '#e0b000', metalness: 0.7, roughness: 0.3 })
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.28, 4.2, 0.28), postMat)
  const right = left.clone()
  left.position.set(-2.6, 2.1, 0)
  right.position.set(2.6, 2.1, 0)
  const banner = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.9, 0.12),
    new THREE.MeshStandardMaterial({ color: '#111', roughness: 0.6 }),
  )
  banner.position.set(0, 4.1, 0)
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  if (ctx) {
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 16; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#111' : '#f4f1ea'
        ctx.fillRect(x * 16, y * 16, 16, 16)
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas)
  banner.material = new THREE.MeshStandardMaterial({ map: tex })
  g.add(left, right, banner)
  return g
}
