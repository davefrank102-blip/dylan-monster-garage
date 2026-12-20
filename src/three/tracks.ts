import * as THREE from 'three'
import type { TrackId } from '../types'
import { TRACKS } from '../game/raceLogic'

export type TrackFeatureKind = 'boost' | 'ramp' | 'star' | 'trex' | 'shark' | 'crusher' | 'loop'

export interface TrackFeature {
  t: number
  kind: TrackFeatureKind
}

export interface TrackLayout {
  id: TrackId
  curve: THREE.CatmullRomCurve3
  frames: ReturnType<THREE.CatmullRomCurve3['computeFrenetFrames']>
  samples: number
  features: TrackFeature[]
  loopRanges: { start: number; end: number }[]
}

function ovalPoint(angle: number, rx: number, rz: number, hill: number): THREE.Vector3 {
  const x = Math.cos(angle) * rx
  const z = Math.sin(angle) * rz
  const y = Math.sin(angle * 2) * hill + Math.sin(angle * 3) * hill * 0.35
  return new THREE.Vector3(x, y, z)
}

function insertLoop(
  points: THREE.Vector3[],
  origin: THREE.Vector3,
  tangent: THREE.Vector3,
  radius: number,
): void {
  const dir = tangent.clone().normalize()
  const up = new THREE.Vector3(0, 1, 0)
  const steps = 28
  for (let i = 0; i <= steps; i += 1) {
    const theta = (i / steps) * Math.PI * 2
    const along = dir.clone().multiplyScalar(Math.sin(theta) * radius)
    const lift = up.clone().multiplyScalar(radius * (1 - Math.cos(theta)))
    points.push(origin.clone().add(along).add(lift))
  }
}

export function buildTrackPoints(trackId: TrackId): { points: THREE.Vector3[]; loopRanges: { start: number; end: number }[] } {
  const info = TRACKS[trackId]
  const rx = trackId === 'championship' ? 78 : trackId === 'stunt' ? 70 : trackId === 'turbo' ? 64 : 58
  const rz = trackId === 'rookie' ? 42 : 48
  const hill = trackId === 'rookie' ? 3.2 : trackId === 'turbo' ? 5.4 : 6.8
  const ovalCount = 72
  const loopAt = Array.from({ length: info.loops }, (_, i) => Math.floor(((i + 1) / (info.loops + 1)) * ovalCount))
  const points: THREE.Vector3[] = []
  const loopRanges: { start: number; end: number }[] = []

  for (let i = 0; i < ovalCount; i += 1) {
    const angle = (i / ovalCount) * Math.PI * 2
    const p = ovalPoint(angle, rx, rz, hill)
    points.push(p)
    if (loopAt.includes(i)) {
      const nextAngle = ((i + 1) / ovalCount) * Math.PI * 2
      const next = ovalPoint(nextAngle, rx, rz, hill)
      const tangent = next.clone().sub(p)
      const start = points.length
      insertLoop(points, p, tangent, trackId === 'rookie' ? 9 : 11)
      loopRanges.push({ start: start / 1, end: points.length })
    }
  }
  return { points, loopRanges }
}

export function featuresFor(trackId: TrackId): TrackFeature[] {
  const info = TRACKS[trackId]
  const features: TrackFeature[] = [
    { t: 0.08, kind: 'boost' },
    { t: 0.18, kind: 'star' },
    { t: 0.27, kind: 'ramp' },
    { t: 0.36, kind: 'boost' },
    { t: 0.46, kind: 'star' },
    { t: 0.58, kind: 'ramp' },
    { t: 0.67, kind: 'boost' },
    { t: 0.79, kind: 'star' },
    { t: 0.88, kind: 'ramp' },
  ]
  if (info.hasTrex) features.push({ t: 0.33, kind: 'trex' }, { t: 0.73, kind: 'trex' })
  if (info.hasShark) features.push({ t: 0.51, kind: 'shark' })
  if (info.hasCrusher) features.push({ t: 0.62, kind: 'crusher' })
  return features
}

export function createTrackLayout(trackId: TrackId): TrackLayout {
  const { points, loopRanges } = buildTrackPoints(trackId)
  const curve = new THREE.CatmullRomCurve3(points, true, 'catmullrom', 0.35)
  const samples = 480
  const frames = curve.computeFrenetFrames(samples, true)
  return {
    id: trackId,
    curve,
    frames,
    samples,
    features: featuresFor(trackId),
    loopRanges,
  }
}

export function frameAt(layout: TrackLayout, t: number): { position: THREE.Vector3; tangent: THREE.Vector3; normal: THREE.Vector3; binormal: THREE.Vector3 } {
  const wrapped = ((t % 1) + 1) % 1
  const position = layout.curve.getPointAt(wrapped)
  const tangent = layout.curve.getTangentAt(wrapped).normalize()
  const sample = wrapped * layout.samples
  const i = Math.floor(sample) % layout.samples
  const next = (i + 1) % layout.samples
  const frac = sample - Math.floor(sample)
  const normal = layout.frames.normals[i].clone().lerp(layout.frames.normals[next], frac).normalize()
  const binormal = layout.frames.binormals[i].clone().lerp(layout.frames.binormals[next], frac).normalize()
  return { position, tangent, normal, binormal }
}

export function trackHasVerticalLoop(layout: TrackLayout): boolean {
  let maxY = -Infinity
  let minY = Infinity
  for (let i = 0; i <= 80; i += 1) {
    const y = layout.curve.getPointAt(i / 80).y
    maxY = Math.max(maxY, y)
    minY = Math.min(minY, y)
  }
  return maxY - minY > 12
}
