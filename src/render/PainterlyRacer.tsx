import { useEffect, useRef } from 'react'
import type { RacerAppearance } from '../types'
import { hairHex, jacketHex, skinHex } from '../game/defaults'

function shade(hex: string, amt: number): string {
  const n = hex.replace('#', '')
  const num = Number.parseInt(n, 16)
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amt))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (num & 255) + amt))
  return `rgb(${r},${g},${b})`
}

function paintHair(ctx: CanvasRenderingContext2D, racer: RacerAppearance, cx: number, cy: number) {
  const color = hairHex(racer.hairColor)
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.ellipse(cx, cy - 8, 52, 40, 0, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = shade(color, 36)
  ctx.beginPath()
  ctx.ellipse(cx - 10, cy - 22, 22, 12, -0.4, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = shade(color, -30)
  if (racer.hairStyle === 'spiky') {
    for (const [x, y, w] of [
      [-34, -28, 16],
      [-12, -46, 18],
      [14, -42, 16],
      [34, -24, 14],
    ] as const) {
      ctx.beginPath()
      ctx.moveTo(cx + x, cy + 4)
      ctx.lineTo(cx + x + w * 0.4, cy + y)
      ctx.lineTo(cx + x + w, cy + 6)
      ctx.fill()
    }
  } else if (racer.hairStyle === 'curly') {
    for (const [x, y, r] of [
      [-36, -10, 16],
      [-16, -28, 18],
      [10, -30, 18],
      [34, -8, 15],
    ] as const) {
      ctx.beginPath()
      ctx.arc(cx + x, cy + y, r, 0, Math.PI * 2)
      ctx.fill()
    }
  } else if (racer.hairStyle === 'ponytail') {
    ctx.beginPath()
    ctx.ellipse(cx + 46, cy + 28, 14, 36, 0.3, 0, Math.PI * 2)
    ctx.fill()
  } else if (racer.hairStyle === 'wavy') {
    ctx.beginPath()
    ctx.ellipse(cx - 46, cy + 30, 16, 40, 0.2, 0, Math.PI * 2)
    ctx.ellipse(cx + 46, cy + 30, 16, 40, -0.2, 0, Math.PI * 2)
    ctx.fill()
  }
}

export function PainterlyRacer({ racer, height = 220 }: { racer: RacerAppearance; height?: number }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const w = 180
    const h = 280
    canvas.width = w * 2
    canvas.height = h * 2
    ctx.setTransform(2, 0, 0, 2, 0, 0)
    ctx.clearRect(0, 0, w, h)

    const skin = skinHex(racer.skin)
    const jacket = jacketHex(racer.jacketColor)
    const cx = 90

    ctx.fillStyle = 'rgba(0,0,0,0.38)'
    ctx.beginPath()
    ctx.ellipse(cx, 268, 46, 10, 0, 0, Math.PI * 2)
    ctx.fill()

    const pants = ctx.createLinearGradient(0, 190, 0, 250)
    pants.addColorStop(0, '#314874')
    pants.addColorStop(1, '#141c2e')
    ctx.fillStyle = pants
    ctx.beginPath()
    ctx.roundRect(58, 188, 26, 62, 10)
    ctx.roundRect(96, 188, 26, 62, 10)
    ctx.fill()

    ctx.fillStyle = '#f4f1ea'
    ctx.beginPath()
    ctx.roundRect(54, 244, 34, 16, 6)
    ctx.roundRect(92, 244, 34, 16, 6)
    ctx.fill()
    ctx.fillStyle = '#1b2740'
    ctx.fillRect(54, 254, 34, 8)
    ctx.fillRect(92, 254, 34, 8)
    ctx.fillStyle = '#e23b2f'
    ctx.fillRect(60, 248, 18, 3)
    ctx.fillRect(98, 248, 18, 3)

    const coat = ctx.createLinearGradient(40, 120, 140, 200)
    coat.addColorStop(0, shade(jacket, 48))
    coat.addColorStop(0.45, jacket)
    coat.addColorStop(1, shade(jacket, -42))
    ctx.fillStyle = coat
    ctx.beginPath()
    ctx.moveTo(48, 128)
    ctx.quadraticCurveTo(90, 108, 132, 128)
    ctx.lineTo(140, 196)
    ctx.quadraticCurveTo(90, 214, 40, 196)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = shade(jacket, 30)
    ctx.beginPath()
    ctx.moveTo(62, 122)
    ctx.quadraticCurveTo(90, 138, 118, 122)
    ctx.lineTo(112, 136)
    ctx.quadraticCurveTo(90, 148, 68, 136)
    ctx.closePath()
    ctx.fill()

    ctx.fillStyle = '#ffe566'
    ctx.fillRect(52, 154, 76, 6)
    ctx.fillStyle = '#1f6bff'
    ctx.fillRect(52, 164, 76, 5)
    ctx.fillStyle = shade(jacket, -28)
    ctx.fillRect(86, 128, 8, 68)
    ctx.fillStyle = '#e0b000'
    for (const y of [142, 158, 174]) {
      ctx.beginPath()
      ctx.arc(90, y, 2.4, 0, Math.PI * 2)
      ctx.fill()
    }

    ctx.fillStyle = coat
    ctx.beginPath()
    ctx.roundRect(28, 132, 24, 58, 12)
    ctx.roundRect(128, 132, 24, 58, 12)
    ctx.fill()
    ctx.fillStyle = '#1a1a1a'
    ctx.beginPath()
    ctx.ellipse(40, 192, 12, 10, 0, 0, Math.PI * 2)
    ctx.ellipse(140, 192, 12, 10, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#2d2d2d'
    ctx.beginPath()
    ctx.ellipse(40, 190, 8, 6, 0, 0, Math.PI * 2)
    ctx.ellipse(140, 190, 8, 6, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = shade(skin, -10)
    ctx.fillRect(80, 108, 20, 18)

    const face = ctx.createRadialGradient(cx - 12, 70, 8, cx, 92, 58)
    face.addColorStop(0, shade(skin, 50))
    face.addColorStop(0.55, skin)
    face.addColorStop(1, shade(skin, -34))
    ctx.fillStyle = face
    ctx.beginPath()
    ctx.ellipse(cx, 92, 48, 52, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.beginPath()
    ctx.ellipse(cx - 46, 96, 10, 14, 0, 0, Math.PI * 2)
    ctx.ellipse(cx + 46, 96, 10, 14, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = 'rgba(227,154,134,0.4)'
    ctx.beginPath()
    ctx.ellipse(cx - 24, 108, 12, 7, 0, 0, Math.PI * 2)
    ctx.ellipse(cx + 24, 108, 12, 7, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.ellipse(cx - 16, 90, 11, 13, 0, 0, Math.PI * 2)
    ctx.ellipse(cx + 16, 90, 11, 13, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#3a2414'
    ctx.beginPath()
    ctx.arc(cx - 14, 92, 6, 0, Math.PI * 2)
    ctx.arc(cx + 18, 92, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(cx - 12, 89, 2.2, 0, Math.PI * 2)
    ctx.arc(cx + 20, 89, 2.2, 0, Math.PI * 2)
    ctx.fill()

    ctx.strokeStyle = shade(skin, -50)
    ctx.lineWidth = 2.4
    ctx.beginPath()
    ctx.moveTo(cx - 28, 76)
    ctx.quadraticCurveTo(cx - 16, 70, cx - 6, 76)
    ctx.moveTo(cx + 6, 76)
    ctx.quadraticCurveTo(cx + 16, 70, cx + 28, 76)
    ctx.stroke()

    ctx.fillStyle = shade(skin, -16)
    ctx.beginPath()
    ctx.ellipse(cx, 106, 7, 5, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#8a3a32'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx - 16, 118)
    ctx.quadraticCurveTo(cx, 132, cx + 16, 118)
    ctx.stroke()

    paintHair(ctx, racer, cx, 78)
    ctx.fillStyle = face
    ctx.beginPath()
    ctx.ellipse(cx, 98, 40, 38, 0, 0.15, Math.PI - 0.15)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.ellipse(cx - 16, 90, 11, 13, 0, 0, Math.PI * 2)
    ctx.ellipse(cx + 16, 90, 11, 13, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#3a2414'
    ctx.beginPath()
    ctx.arc(cx - 14, 92, 6, 0, Math.PI * 2)
    ctx.arc(cx + 18, 92, 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#fff'
    ctx.beginPath()
    ctx.arc(cx - 12, 89, 2.2, 0, Math.PI * 2)
    ctx.arc(cx + 20, 89, 2.2, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#8a3a32'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(cx - 16, 118)
    ctx.quadraticCurveTo(cx, 132, cx + 16, 118)
    ctx.stroke()
  }, [racer])

  return <canvas ref={ref} className="racer-body painterly-racer" style={{ height, width: 'auto' }} aria-label={racer.name} />
}
