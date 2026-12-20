import type { RaceConfig, RaceInput, RaceState } from '../game/raceLogic'
import { TRACKS, collectStar, createRaceState, hitHazard, racePlace, stepRace } from '../game/raceLogic'
import { drawRearCar } from './CarArt'

export interface RaceEngineHandle {
  stop: () => void
  setInput: (input: Partial<RaceInput>) => void
  getState: () => RaceState
}

interface Segment {
  curve: number
  hill: number
  feature: 'none' | 'loop' | 'boost' | 'ramp' | 'star' | 'trex' | 'shark' | 'crusher'
}

function buildTrack(trackId: RaceConfig['track']): Segment[] {
  const info = TRACKS[trackId]
  const count = 480
  const segments: Segment[] = []
  for (let i = 0; i < count; i += 1) {
    const t = i / count
    const curve = Math.sin(t * Math.PI * 6) * (trackId === 'rookie' ? 1.6 : 2.4)
    const hill = Math.sin(t * Math.PI * 4) * 900
    let feature: Segment['feature'] = 'none'
    if (i % 70 === 20) feature = 'boost'
    if (i % 90 === 40) feature = 'star'
    if (i % 110 === 55) feature = 'ramp'
    if (info.loops > 0) {
      const gap = Math.floor(count / (info.loops + 1))
      for (let loop = 1; loop <= info.loops; loop += 1) {
        const start = gap * loop
        if (i >= start && i < start + 22) feature = 'loop'
      }
    }
    if (info.hasTrex && i % 130 === 80) feature = 'trex'
    if (info.hasShark && i % 150 === 100) feature = 'shark'
    if (info.hasCrusher && i % 160 === 120) feature = 'crusher'
    segments.push({ curve, hill, feature })
  }
  return segments
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5
    const b = a + Math.PI / 5
    ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r)
    ctx.lineTo(x + Math.cos(b) * r * 0.45, y + Math.sin(b) * r * 0.45)
  }
  ctx.closePath()
  ctx.fill()
}

export function startRaceEngine(
  canvas: HTMLCanvasElement,
  config: RaceConfig,
  onState: (state: RaceState) => void,
  onEvent: (kind: string, state: RaceState) => void,
): RaceEngineHandle {
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return { stop: () => undefined, setInput: () => undefined, getState: () => createRaceState(config) }
  }

  const segments = buildTrack(config.track)
  const info = TRACKS[config.track]
  let state = createRaceState(config)
  let input: RaceInput = { left: false, right: false, turbo: false, jump: false }
  let running = true
  let last = performance.now()
  let raf = 0
  const hitCooldown = new Set<string>()
  let lastCountdownSpoken = 4

  const resize = () => {
    const parent = canvas.parentElement
    const w = parent?.clientWidth || 960
    const h = parent?.clientHeight || 540
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.floor(w * dpr)
    canvas.height = Math.floor(h * dpr)
    canvas.style.width = `${w}px`
    canvas.style.height = `${h}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }
  resize()
  window.addEventListener('resize', resize)

  const loopProgress = () => {
    const z = state.player.z % info.length
    const idx = Math.floor((z / info.length) * segments.length)
    if (segments[idx]?.feature !== 'loop') return -1
    let start = idx
    while (start > 0 && segments[start - 1]?.feature === 'loop') start -= 1
    let end = idx
    while (end < segments.length - 1 && segments[end + 1]?.feature === 'loop') end += 1
    return (idx - start) / Math.max(1, end - start)
  }

  const draw = () => {
    const w = canvas.clientWidth
    const h = canvas.clientHeight
    const sky = ctx.createLinearGradient(0, 0, 0, h)
    sky.addColorStop(0, '#12081f')
    sky.addColorStop(0.42, '#2a1240')
    sky.addColorStop(1, '#1a0d08')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)

    ctx.fillStyle = 'rgba(255, 180, 60, 0.12)'
    for (let i = 0; i < 8; i += 1) {
      ctx.beginPath()
      ctx.arc((i * 173) % w, 40 + (i % 3) * 18, 2, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.save()
    const loop = loopProgress()
    if (loop >= 0) {
      ctx.translate(w / 2, h / 2)
      ctx.rotate(loop * Math.PI * 2)
      ctx.translate(-w / 2, -h / 2)
    }

    ctx.strokeStyle = 'rgba(255, 122, 24, 0.35)'
    ctx.lineWidth = 14
    ctx.beginPath()
    ctx.arc(w * 0.22, h * 0.22, Math.min(w, h) * 0.16, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.arc(w * 0.78, h * 0.2, Math.min(w, h) * 0.13, 0, Math.PI * 2)
    ctx.stroke()

    const playerSeg = ((state.player.z % info.length) / info.length) * segments.length
    const camZ = state.player.z
    let x = 0
    let dx = 0
    const projected: { y: number; cx: number; roadW: number; seg: Segment; n: number }[] = []

    for (let n = 70; n >= 0; n -= 1) {
      const i = Math.floor(playerSeg + n) % segments.length
      const seg = segments[i]
      const t = n / 70
      const y = h * 0.96 - t * h * 0.46 - seg.hill * 0.00004 * h
      dx += seg.curve * 0.035
      x += dx * (1 - t)
      const roadW = w * (0.62 - t * 0.54)
      const cx = w / 2 + x * 18 - state.player.x * roadW * 0.38
      projected.push({ y, cx, roadW, seg, n })
    }

    for (let i = 0; i < projected.length - 1; i += 1) {
      const a = projected[i]
      const b = projected[i + 1]
      ctx.fillStyle = a.n % 2 === 0 ? '#2a1810' : '#23140d'
      ctx.fillRect(0, Math.min(a.y, b.y), w, Math.abs(b.y - a.y) + 2)

      ctx.fillStyle = a.n % 2 === 0 ? '#3a3f4c' : '#2f3440'
      ctx.beginPath()
      ctx.moveTo(a.cx - a.roadW, a.y)
      ctx.lineTo(a.cx + a.roadW, a.y)
      ctx.lineTo(b.cx + b.roadW, b.y)
      ctx.lineTo(b.cx - b.roadW, b.y)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = a.n % 2 === 0 ? '#f4f1ea' : '#d9dee8'
      ctx.fillRect(a.cx - 3, a.y, 6, Math.max(2, b.y - a.y))

      ctx.strokeStyle = '#ff7a18'
      ctx.lineWidth = Math.max(3, a.roadW * 0.06)
      ctx.shadowColor = '#ff9a3c'
      ctx.shadowBlur = 16
      ctx.beginPath()
      ctx.moveTo(a.cx - a.roadW, a.y)
      ctx.lineTo(b.cx - b.roadW, b.y)
      ctx.moveTo(a.cx + a.roadW, a.y)
      ctx.lineTo(b.cx + b.roadW, b.y)
      ctx.stroke()
      ctx.shadowBlur = 0

      if (b.seg.feature === 'boost') {
        ctx.fillStyle = '#39ff14'
        ctx.globalAlpha = 0.85
        ctx.fillRect(b.cx - b.roadW * 0.28, b.y - 10, b.roadW * 0.56, 10)
        ctx.globalAlpha = 1
      }
      if (b.seg.feature === 'star') {
        ctx.fillStyle = '#ffe566'
        drawStar(ctx, b.cx, b.y - 22, Math.max(6, b.roadW * 0.08))
      }
      if (b.seg.feature === 'ramp') {
        ctx.fillStyle = '#ffb703'
        ctx.beginPath()
        ctx.moveTo(b.cx - b.roadW * 0.35, b.y)
        ctx.lineTo(b.cx, b.y - 18)
        ctx.lineTo(b.cx + b.roadW * 0.35, b.y)
        ctx.fill()
      }
      if (b.seg.feature === 'loop') {
        ctx.strokeStyle = '#ff9a3c'
        ctx.lineWidth = Math.max(6, b.roadW * 0.08)
        ctx.beginPath()
        ctx.arc(b.cx, b.y - b.roadW * 0.55, Math.max(18, b.roadW * 0.55), 0, Math.PI * 2)
        ctx.stroke()
      }
      if (b.seg.feature === 'trex' || b.seg.feature === 'shark' || b.seg.feature === 'crusher') {
        ctx.font = `${Math.max(16, b.roadW * 0.18)}px sans-serif`
        ctx.fillText(b.seg.feature === 'trex' ? '🦖' : b.seg.feature === 'shark' ? '🦈' : '⚙️', b.cx + b.roadW * 0.55, b.y)
      }
    }

    for (const rival of state.rivals) {
      const dz = rival.z - camZ
      if (dz > 30 && dz < 1100) {
        const t = Math.min(1, dz / 1100)
        const scale = 1.15 - t * 0.9
        const rx = w / 2 + rival.x * 160 * scale - state.player.x * 90
        const ry = h * 0.92 - t * h * 0.38
        ctx.save()
        ctx.translate(rx, ry)
        ctx.scale(Math.max(0.28, scale), Math.max(0.28, scale))
        const color = rival.name === 'Viper' ? '#e0b000' : rival.name === 'Ziggy' ? '#7CFF2A' : '#c0c6d0'
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.moveTo(-34, 8)
        ctx.lineTo(-22, -16)
        ctx.lineTo(22, -16)
        ctx.lineTo(34, 8)
        ctx.lineTo(36, 22)
        ctx.lineTo(-36, 22)
        ctx.closePath()
        ctx.fill()
        ctx.fillStyle = '#111'
        ctx.fillRect(-30, 18, 14, 10)
        ctx.fillRect(16, 18, 14, 10)
        ctx.restore()
      }
    }

    if (state.rescue) {
      ctx.strokeStyle = '#39ff14'
      ctx.lineWidth = 8
      ctx.shadowColor = '#39ff14'
      ctx.shadowBlur = 18
      ctx.beginPath()
      ctx.moveTo(w / 2, 0)
      ctx.lineTo(w / 2, h * 0.78)
      ctx.stroke()
      ctx.shadowBlur = 0
    }

    const jump = state.jumping ? -90 * Math.sin(state.jumpHeight * Math.PI) : 0
    const flip = state.flipped && state.jumping ? Math.sin(state.jumpHeight * Math.PI) * 0.7 : 0
    ctx.save()
    ctx.translate(w / 2, h * 0.86 + jump)
    ctx.rotate(flip)
    drawRearCar(ctx, config.car, 0, 0, 1.7, config.upgrades, 0)
    ctx.restore()

    ctx.restore()

    ctx.fillStyle = 'rgba(0,0,0,0.5)'
    ctx.fillRect(12, 12, 230, 82)
    ctx.strokeStyle = '#e0b000'
    ctx.strokeRect(12, 12, 230, 82)
    ctx.fillStyle = '#ffe566'
    ctx.font = 'bold 18px sans-serif'
    ctx.fillText(info.name, 24, 36)
    ctx.fillStyle = '#fff'
    ctx.font = '16px sans-serif'
    ctx.fillText(`Lap ${state.lap}/${state.laps}   Place ${racePlace(state)}`, 24, 58)
    ctx.fillText(`Stars ${state.stars}   Boost ${Math.round(state.boost * 100)}%`, 24, 78)

    ctx.fillStyle = '#222'
    ctx.fillRect(w - 180, 20, 150, 16)
    ctx.fillStyle = '#ff7a18'
    ctx.fillRect(w - 180, 20, 150 * state.boost, 16)

    if (!state.started) {
      ctx.fillStyle = 'rgba(0,0,0,0.35)'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#ffe566'
      ctx.font = 'bold 84px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(String(Math.max(1, Math.ceil(state.countdown))), w / 2, h / 2)
      ctx.textAlign = 'left'
    }

    if (state.finished) {
      ctx.fillStyle = 'rgba(0,0,0,0.5)'
      ctx.fillRect(0, 0, w, h)
      ctx.fillStyle = '#ffe566'
      ctx.font = 'bold 42px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(state.playerWon ? 'YOU WIN!' : 'GOOD RACE!', w / 2, h / 2)
      ctx.font = '22px sans-serif'
      ctx.fillStyle = '#fff'
      ctx.fillText('Tap Continue', w / 2, h / 2 + 40)
      ctx.textAlign = 'left'
    }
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

    const z = state.player.z % info.length
    const idx = Math.floor((z / info.length) * segments.length)
    const feature = segments[idx]?.feature
    const key = `${Math.floor(state.player.z / 40)}-${feature}`
    if (feature === 'star' && !hitCooldown.has(key)) {
      hitCooldown.add(key)
      state = collectStar(state)
      onEvent('star', state)
    }
    if (feature === 'boost' && !hitCooldown.has(key)) {
      hitCooldown.add(key)
      state = { ...state, boost: Math.min(1, state.boost + 0.3), lastCallout: 'Turbo boost!' }
      onEvent('boost', state)
    }
    if ((feature === 'trex' || feature === 'shark' || feature === 'crusher') && !hitCooldown.has(key) && Math.abs(state.player.x) < 0.8) {
      hitCooldown.add(key)
      state = hitHazard(state, feature)
      onEvent('hazard', state)
    }
    if (feature === 'ramp' && !state.jumping) {
      state = { ...state, jumping: true, jumpHeight: 0.01 }
    }
    if (!prev.finished && state.finished) onEvent('finish', state)

    draw()
    onState(state)
    raf = requestAnimationFrame(tick)
  }

  raf = requestAnimationFrame(tick)

  return {
    stop: () => {
      running = false
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    },
    setInput: (partial) => {
      input = { ...input, ...partial }
    },
    getState: () => state,
  }
}
