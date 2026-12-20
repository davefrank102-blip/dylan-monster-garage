import * as THREE from 'three'
import type { CarCustomization } from '../types'
import { bodyColorHex } from '../game/defaults'

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const n = hex.replace('#', '')
  return {
    r: Number.parseInt(n.slice(0, 2), 16),
    g: Number.parseInt(n.slice(2, 4), 16),
    b: Number.parseInt(n.slice(4, 6), 16),
  }
}

function shade(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex)
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)))
  return `rgb(${clamp(r + amount)}, ${clamp(g + amount)}, ${clamp(b + amount)})`
}

export function paintLiveryCanvas(car: CarCustomization, size = 1024): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size / 2
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  const body = bodyColorHex(car.bodyColor)
  const light = car.bodyColor === 'solar-yellow' || car.bodyColor === 'pearl-white'
  const accent = light ? '#e23b2f' : '#ffb703'
  const w = canvas.width
  const h = canvas.height

  const grad = ctx.createLinearGradient(0, 0, 0, h)
  grad.addColorStop(0, shade(body, 36))
  grad.addColorStop(0.45, body)
  grad.addColorStop(1, shade(body, -40))
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)

  ctx.globalAlpha = 0.12
  for (let i = 0; i < 80; i += 1) {
    ctx.fillStyle = i % 2 === 0 ? '#ffffff' : '#000000'
    ctx.fillRect((i * 97) % w, (i * 53) % h, 18, 3)
  }
  ctx.globalAlpha = 1

  if (car.pattern === 'flames') {
    ctx.fillStyle = accent
    ctx.beginPath()
    ctx.moveTo(w * 0.08, h * 0.72)
    ctx.bezierCurveTo(w * 0.22, h * 0.18, w * 0.34, h * 0.78, w * 0.48, h * 0.28)
    ctx.bezierCurveTo(w * 0.58, h * 0.7, w * 0.72, h * 0.22, w * 0.9, h * 0.62)
    ctx.lineTo(w * 0.86, h * 0.86)
    ctx.bezierCurveTo(w * 0.6, h * 0.7, w * 0.3, h * 0.92, w * 0.1, h * 0.84)
    ctx.closePath()
    ctx.fill()
    ctx.fillStyle = '#ff4d00'
    ctx.beginPath()
    ctx.moveTo(w * 0.16, h * 0.78)
    ctx.bezierCurveTo(w * 0.3, h * 0.42, w * 0.46, h * 0.8, w * 0.62, h * 0.5)
    ctx.bezierCurveTo(w * 0.7, h * 0.74, w * 0.78, h * 0.58, w * 0.84, h * 0.74)
    ctx.lineTo(w * 0.8, h * 0.88)
    ctx.bezierCurveTo(w * 0.5, h * 0.78, w * 0.28, h * 0.92, w * 0.18, h * 0.86)
    ctx.fill()
  } else if (car.pattern === 'stripes') {
    ctx.fillStyle = '#f4f1ea'
    ctx.fillRect(w * 0.42, 0, w * 0.055, h)
    ctx.fillRect(w * 0.525, 0, w * 0.055, h)
    ctx.fillStyle = '#1a1a1a'
    ctx.fillRect(w * 0.415, 0, w * 0.008, h)
    ctx.fillRect(w * 0.578, 0, w * 0.008, h)
  } else if (car.pattern === 'lightning') {
    ctx.fillStyle = '#ffe566'
    ctx.beginPath()
    ctx.moveTo(w * 0.58, h * 0.08)
    ctx.lineTo(w * 0.4, h * 0.48)
    ctx.lineTo(w * 0.52, h * 0.48)
    ctx.lineTo(w * 0.38, h * 0.92)
    ctx.lineTo(w * 0.66, h * 0.42)
    ctx.lineTo(w * 0.52, h * 0.42)
    ctx.closePath()
    ctx.fill()
  } else if (car.pattern === 'checkered') {
    const cell = 28
    for (let y = 0; y < 6; y += 1) {
      for (let x = 0; x < 8; x += 1) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#111111' : '#f4f1ea'
        ctx.fillRect(w * 0.08 + x * cell, h * 0.28 + y * cell, cell, cell)
        ctx.fillRect(w * 0.68 + x * cell, h * 0.28 + y * cell, cell, cell)
      }
    }
  } else if (car.pattern === 'starburst') {
    ctx.fillStyle = '#ffe566'
    ctx.beginPath()
    const cx = w * 0.5
    const cy = h * 0.5
    for (let i = 0; i < 10; i += 1) {
      const a = -Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 === 0 ? 92 : 38
      const x = cx + Math.cos(a) * r
      const y = cy + Math.sin(a) * r
      if (i === 0) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.closePath()
    ctx.fill()
  }

  ctx.fillStyle = light ? '#1a1a1a' : '#ffffff'
  ctx.strokeStyle = light ? '#ffffff' : '#111111'
  ctx.lineWidth = 10
  ctx.font = `900 ${Math.round(h * 0.42)}px Trebuchet MS, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.strokeText(car.number, w * 0.5, h * 0.52)
  ctx.fillText(car.number, w * 0.5, h * 0.52)
  ctx.font = `900 ${Math.round(h * 0.28)}px Trebuchet MS, sans-serif`
  ctx.strokeText(car.number, w * 0.18, h * 0.55)
  ctx.fillText(car.number, w * 0.18, h * 0.55)
  ctx.strokeText(car.number, w * 0.82, h * 0.55)
  ctx.fillText(car.number, w * 0.82, h * 0.55)

  return canvas
}

export function createLiveryTexture(car: CarCustomization): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(paintLiveryCanvas(car))
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.needsUpdate = true
  return texture
}

export function liveryKey(car: CarCustomization): string {
  return `${car.bodyColor}|${car.pattern}|${car.number}|${car.spoiler}|${car.wheels}`
}
