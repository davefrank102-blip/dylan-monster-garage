import * as THREE from 'three'

export function disposeMaterial(material: THREE.Material | THREE.Material[]): void {
  const list = Array.isArray(material) ? material : [material]
  for (const mat of list) {
    const anyMat = mat as THREE.MeshStandardMaterial
    anyMat.map?.dispose()
    anyMat.emissiveMap?.dispose()
    anyMat.normalMap?.dispose()
    anyMat.roughnessMap?.dispose()
    anyMat.metalnessMap?.dispose()
    anyMat.aoMap?.dispose()
    mat.dispose()
  }
}

export function disposeObject(root: THREE.Object3D): void {
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh
    if (mesh.geometry) mesh.geometry.dispose()
    if (mesh.material) disposeMaterial(mesh.material)
  })
}

export function disposeRenderer(renderer: THREE.WebGLRenderer): void {
  renderer.dispose()
  renderer.forceContextLoss()
  const canvas = renderer.domElement
  canvas.width = 1
  canvas.height = 1
}

export function disposeScene(scene: THREE.Scene, renderer: THREE.WebGLRenderer): void {
  disposeObject(scene)
  scene.clear()
  disposeRenderer(renderer)
}
