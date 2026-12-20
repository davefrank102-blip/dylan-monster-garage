import * as THREE from 'three'

export function createArena(): THREE.Group {
  const g = new THREE.Group()
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(140, 48),
    new THREE.MeshStandardMaterial({ color: '#2a1a28', roughness: 0.85, metalness: 0.1 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.4
  floor.receiveShadow = true
  g.add(floor)

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(130, 130, 36, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: '#3a2048', side: THREE.BackSide, roughness: 0.9 }),
  )
  wall.position.y = 16
  g.add(wall)

  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(10, 0.45, 8, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#ff7a18', emissive: '#ff7a18', emissiveIntensity: 0.55 }),
    )
    arch.position.set(Math.cos(a) * 92, 8, Math.sin(a) * 92)
    arch.lookAt(0, 8, 0)
    g.add(arch)
  }

  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2
    const spot = new THREE.SpotLight('#ffe6b0', 80, 90, 0.45, 0.4, 1)
    spot.position.set(Math.cos(a) * 40, 28, Math.sin(a) * 40)
    spot.target.position.set(0, 0, 0)
    g.add(spot, spot.target)
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.5, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#fff1c2' }),
    )
    bulb.position.copy(spot.position)
    g.add(bulb)
  }

  const bannerCanvas = document.createElement('canvas')
  bannerCanvas.width = 128
  bannerCanvas.height = 128
  const ctx = bannerCanvas.getContext('2d')
  if (ctx) {
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#111' : '#f4f1ea'
        ctx.fillRect(x * 16, y * 16, 16, 16)
      }
    }
  }
  const bannerTex = new THREE.CanvasTexture(bannerCanvas)
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2 + 0.3
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 5),
      new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide }),
    )
    banner.position.set(Math.cos(a) * 100, 12, Math.sin(a) * 100)
    banner.lookAt(0, 12, 0)
    g.add(banner)
  }

  return g
}

export function createConfetti(): THREE.Points {
  const count = 180
  const pos = new Float32Array(count * 3)
  for (let i = 0; i < count; i += 1) {
    pos[i * 3] = (Math.random() - 0.5) * 18
    pos[i * 3 + 1] = 4 + Math.random() * 10
    pos[i * 3 + 2] = (Math.random() - 0.5) * 18
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const points = new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: '#ffe566', size: 0.22, transparent: true, opacity: 0 }),
  )
  points.name = 'confetti'
  return points
}
