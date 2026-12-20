import * as THREE from 'three'

function metal(color: string, emissive = '#000000'): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, metalness: 0.7, roughness: 0.32, emissive, emissiveIntensity: 0.25 })
}

export function createTrex(): THREE.Group {
  const g = new THREE.Group()
  g.name = 'hazard-trex'
  const hide = metal('#6b7a3a')
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 3.4), hide)
  body.position.y = 2.4
  const neck = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.4, 1.2), hide)
  neck.position.set(0, 3.6, -1.4)
  const head = new THREE.Group()
  head.name = 'jaw'
  const skull = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.8, 1.8), hide)
  skull.position.set(0, 0.3, -0.4)
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.35, 1.6), metal('#55632e'))
  jaw.name = 'lower-jaw'
  jaw.position.set(0, -0.25, -0.35)
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 8), new THREE.MeshStandardMaterial({ color: '#ffb703', emissive: '#ff7a18', emissiveIntensity: 1.4 }))
  const eyeR = eyeL.clone()
  eyeL.position.set(-0.4, 0.45, -1.1)
  eyeR.position.set(0.4, 0.45, -1.1)
  head.add(skull, jaw, eyeL, eyeR)
  head.position.set(0, 4.1, -2.1)
  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.6, 8), hide)
  tail.rotation.x = Math.PI / 2
  tail.position.set(0, 2.3, 2.4)
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.5, 2.2, 0.6), hide)
  const legR = legL.clone()
  legL.position.set(-0.7, 1.1, 0.4)
  legR.position.set(0.7, 1.1, 0.4)
  g.add(body, neck, head, tail, legL, legR)
  g.scale.setScalar(1.15)
  return g
}

export function createShark(): THREE.Group {
  const g = new THREE.Group()
  g.name = 'hazard-shark'
  const hide = metal('#8a96a8')
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.5, 16, 12), hide)
  body.scale.set(1.1, 0.8, 2.4)
  body.position.y = 3.4
  const jaw = new THREE.Mesh(new THREE.ConeGeometry(1.1, 1.8, 10), metal('#d9dee8'))
  jaw.name = 'jaw'
  jaw.rotation.x = Math.PI / 2
  jaw.position.set(0, 3.1, -2.4)
  const fin = new THREE.Mesh(new THREE.ConeGeometry(0.35, 1.4, 6), hide)
  fin.position.set(0, 4.6, 0.2)
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: '#111', emissive: '#3ecbff', emissiveIntensity: 0.8 }))
  const eyeR = eyeL.clone()
  eyeL.position.set(-0.7, 3.6, -1.6)
  eyeR.position.set(0.7, 3.6, -1.6)
  g.add(body, jaw, fin, eyeL, eyeR)
  return g
}

export function createCrusher(): THREE.Group {
  const g = new THREE.Group()
  g.name = 'hazard-crusher'
  const steel = metal('#6a7380')
  const left = new THREE.Mesh(new THREE.BoxGeometry(0.7, 4.2, 1.4), steel)
  const right = left.clone()
  left.position.set(-2.4, 2.2, 0)
  right.position.set(2.4, 2.2, 0)
  const beam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.5, 1.2), metal('#ff7a18', '#ff7a18'))
  beam.position.set(0, 4.4, 0)
  const pistonL = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.6, 1.1), metal('#c0c6d0'))
  const pistonR = pistonL.clone()
  pistonL.name = 'piston-l'
  pistonR.name = 'piston-r'
  pistonL.position.set(-1.3, 2.4, 0)
  pistonR.position.set(1.3, 2.4, 0)
  g.add(left, right, beam, pistonL, pistonR)
  return g
}

export function animateHazard(group: THREE.Group, time: number): void {
  if (group.name === 'hazard-trex') {
    const jaw = group.getObjectByName('jaw')
    if (jaw) jaw.rotation.x = Math.sin(time * 4.2) * 0.28
    const lower = group.getObjectByName('lower-jaw')
    if (lower) lower.rotation.x = 0.25 + Math.sin(time * 4.2) * 0.35
  }
  if (group.name === 'hazard-shark') {
    const jaw = group.getObjectByName('jaw')
    if (jaw) jaw.rotation.x = Math.PI / 2 + Math.sin(time * 5) * 0.2
    group.position.y = Math.sin(time * 2.2) * 0.25
  }
  if (group.name === 'hazard-crusher') {
    const l = group.getObjectByName('piston-l')
    const r = group.getObjectByName('piston-r')
    const squeeze = 0.55 + Math.abs(Math.sin(time * 3.1)) * 0.7
    if (l) l.position.x = -squeeze
    if (r) r.position.x = squeeze
  }
}
