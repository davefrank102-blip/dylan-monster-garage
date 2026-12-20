import * as THREE from 'three'

function skyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 16
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, 256)
    g.addColorStop(0, '#1e90ff')
    g.addColorStop(0.38, '#5cbcff')
    g.addColorStop(0.68, '#ffd36a')
    g.addColorStop(1, '#ff9a2e')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 16, 256)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

export function createArena(): THREE.Group {
  const g = new THREE.Group()
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(170, 32, 20),
    new THREE.MeshBasicMaterial({ map: skyTexture(), side: THREE.BackSide }),
  )
  g.add(sky)

  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(140, 48),
    new THREE.MeshStandardMaterial({ color: '#d9a24a', roughness: 0.7, metalness: 0.12 }),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -0.4
  floor.receiveShadow = true
  g.add(floor)

  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(128, 128, 28, 32, 1, true),
    new THREE.MeshStandardMaterial({ color: '#f0c56a', side: THREE.BackSide, roughness: 0.75 }),
  )
  wall.position.y = 12
  g.add(wall)

  for (let i = 0; i < 10; i += 1) {
    const a = (i / 10) * Math.PI * 2
    const arch = new THREE.Mesh(
      new THREE.TorusGeometry(12, 0.7, 10, 28, Math.PI),
      new THREE.MeshStandardMaterial({ color: '#ff6b00', emissive: '#ff8811', emissiveIntensity: 1.15, metalness: 0.35, roughness: 0.25 }),
    )
    arch.position.set(Math.cos(a) * 42, 8, Math.sin(a) * 42)
    arch.lookAt(0, 9, 0)
    g.add(arch)
  }

  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2
    const spot = new THREE.SpotLight('#fff4cc', 140, 110, 0.42, 0.35, 1)
    spot.position.set(Math.cos(a) * 36, 32, Math.sin(a) * 36)
    spot.target.position.set(0, 0, 0)
    g.add(spot, spot.target)
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.7, 8, 8),
      new THREE.MeshBasicMaterial({ color: '#fff8d8' }),
    )
    bulb.position.copy(spot.position)
    g.add(bulb)
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(4.5, 22, 12, 1, true),
      new THREE.MeshBasicMaterial({ color: '#ffe9a8', transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }),
    )
    beam.position.set(spot.position.x, 20, spot.position.z)
    g.add(beam)
  }

  const colors = ['#e23b2f', '#1f6bff', '#ffd21f', '#7CFF2A', '#ff7a18', '#7b3fe4']
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + 0.2
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 4.2),
      new THREE.MeshStandardMaterial({ color: colors[i % colors.length], side: THREE.DoubleSide, emissive: colors[i % colors.length], emissiveIntensity: 0.2 }),
    )
    banner.position.set(Math.cos(a) * 96, 13, Math.sin(a) * 96)
    banner.lookAt(0, 13, 0)
    g.add(banner)
  }

  const check = document.createElement('canvas')
  check.width = 128
  check.height = 128
  const ctx = check.getContext('2d')
  if (ctx) {
    for (let y = 0; y < 8; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#111' : '#f4f1ea'
        ctx.fillRect(x * 16, y * 16, 16, 16)
      }
    }
  }
  const bannerTex = new THREE.CanvasTexture(check)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2
    const banner = new THREE.Mesh(
      new THREE.PlaneGeometry(8, 5),
      new THREE.MeshStandardMaterial({ map: bannerTex, side: THREE.DoubleSide }),
    )
    banner.position.set(Math.cos(a) * 100, 14, Math.sin(a) * 100)
    banner.lookAt(0, 14, 0)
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
