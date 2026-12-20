import type { CarCustomization, Upgrades } from '../types'
import { bodyColorHex, wheelHex } from '../game/defaults'

interface Props {
  car: CarCustomization
  upgrades?: Upgrades
  width?: number
  view?: 'side' | 'rear'
}

function Pattern({ car }: { car: CarCustomization }) {
  const accent = car.bodyColor === 'solar-yellow' || car.bodyColor === 'pearl-white' ? '#e23b2f' : '#ffb703'
  switch (car.pattern) {
    case 'flames':
      return (
        <g fill={accent} opacity="0.95">
          <path d="M70 78 C90 50 110 86 130 58 C140 80 160 62 176 78 C150 92 120 86 70 90 Z" />
          <path d="M86 92 C110 70 128 100 154 78 C148 100 120 104 86 100 Z" fill="#ff4d00" />
        </g>
      )
    case 'stripes':
      return (
        <g fill="#f4f1ea">
          <rect x="78" y="62" width="10" height="42" rx="2" />
          <rect x="94" y="62" width="10" height="42" rx="2" />
        </g>
      )
    case 'lightning':
      return <polygon points="118,58 104,82 116,82 100,108 132,78 118,78 134,58" fill="#ffe566" />
    case 'checkered':
      return (
        <g>
          {Array.from({ length: 8 }).map((_, i) => (
            <rect
              key={i}
              x={150 + (i % 4) * 8}
              y={70 + Math.floor(i / 4) * 8}
              width="8"
              height="8"
              fill={i % 2 === 0 ? '#111' : '#f4f1ea'}
            />
          ))}
        </g>
      )
    case 'starburst':
      return <polygon points="120,58 126,74 144,74 130,84 136,100 120,90 104,100 110,84 96,74 114,74" fill="#ffe566" />
    default:
      return null
  }
}

function Spoiler({ car }: { car: CarCustomization }) {
  const glow = car.spoiler === 'hyper'
  if (car.spoiler === 'none') return null
  if (car.spoiler === 'lip') return <rect x="188" y="70" width="18" height="6" rx="2" fill="#222" />
  if (car.spoiler === 'gt') {
    return (
      <g fill="#1a1a1a">
        <rect x="186" y="52" width="6" height="24" />
        <rect x="176" y="50" width="28" height="6" rx="2" />
      </g>
    )
  }
  if (car.spoiler === 'rocket') {
    return (
      <g fill="#cfd6e0">
        <polygon points="184,78 206,50 210,78" />
        <polygon points="184,78 206,96 210,78" />
      </g>
    )
  }
  return (
    <g>
      <rect x="176" y="48" width="30" height="7" rx="2" fill={glow ? '#39ff14' : '#222'} />
      <rect x="188" y="54" width="6" height="24" fill="#222" />
    </g>
  )
}

function Wheel({ cx, cy, car }: { cx: number; cy: number; car: CarCustomization }) {
  const rim = wheelHex(car.wheels)
  return (
    <g>
      <circle cx={cx} cy={cy} r="16" fill="#1a1a1a" />
      <circle cx={cx} cy={cy} r="10" fill={rim} />
      <circle cx={cx} cy={cy} r="4" fill="#333" />
      {car.wheels === 'turbo' && <circle cx={cx} cy={cy} r="12" fill="none" stroke="#7ad7ff" strokeWidth="2" />}
    </g>
  )
}

export function SuperCar({ car, upgrades, width = 280, view = 'side' }: Props) {
  const body = bodyColorHex(car.bodyColor)
  if (view === 'rear') {
    return (
      <svg className="super-car rear" width={width} viewBox="0 0 220 140" role="img" aria-label="supercar rear view">
        <ellipse cx="110" cy="128" rx="70" ry="8" fill="rgba(0,0,0,0.35)" />
        <SpoilerRear car={car} />
        <path d="M40 88 L58 48 L162 48 L180 88 L188 112 L32 112 Z" fill={body} stroke="#111" strokeWidth="3" />
        <rect x="70" y="56" width="80" height="22" rx="6" fill="#1b2838" />
        <rect x="48" y="92" width="28" height="10" rx="3" fill="#ff3b30" />
        <rect x="144" y="92" width="28" height="10" rx="3" fill="#ff3b30" />
        <text x="110" y="86" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" stroke="#111" strokeWidth="0.6">
          {car.number}
        </text>
        <PatternRear car={car} />
        <Wheel cx={58} cy={112} car={car} />
        <Wheel cx={162} cy={112} car={car} />
        {upgrades?.sparkleSpeed && <circle cx="110" cy="40" r="6" fill="#ffe566" />}
        {upgrades?.turbo && <path d="M96 118 L110 136 L124 118" fill="#ff7a18" />}
      </svg>
    )
  }

  return (
    <svg className="super-car side" width={width} viewBox="0 0 240 130" role="img" aria-label="custom supercar">
      <ellipse cx="120" cy="118" rx="90" ry="8" fill="rgba(0,0,0,0.3)" />
      <Spoiler car={car} />
      <path d="M28 86 L48 58 L92 46 L150 46 L188 62 L214 86 L214 98 L28 98 Z" fill={body} stroke="#111" strokeWidth="3" />
      <path d="M92 50 L112 34 L150 34 L168 50 Z" fill="#1b2838" />
      <Pattern car={car} />
      <text x="128" y="82" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" stroke="#111" strokeWidth="0.5">
        {car.number}
      </text>
      <Wheel cx={70} cy={100} car={car} />
      <Wheel cx={176} cy={100} car={car} />
      {upgrades?.stuntWings && <path d="M40 70 L20 58 L44 78" fill="#7ad7ff" />}
      {upgrades?.turbo && <circle cx="30" cy="90" r="5" fill="#ff7a18" />}
    </svg>
  )
}

function SpoilerRear({ car }: { car: CarCustomization }) {
  if (car.spoiler === 'none') return null
  const color = car.spoiler === 'hyper' ? '#39ff14' : '#222'
  return <rect x="62" y="34" width="96" height="10" rx="3" fill={color} />
}

function PatternRear({ car }: { car: CarCustomization }) {
  if (car.pattern === 'flames') {
    return <path d="M50 70 C80 50 110 78 140 52 C160 74 176 60 186 74" fill="none" stroke="#ff7a18" strokeWidth="6" />
  }
  if (car.pattern === 'stripes') {
    return (
      <g fill="#f4f1ea">
        <rect x="98" y="50" width="8" height="60" />
        <rect x="114" y="50" width="8" height="60" />
      </g>
    )
  }
  if (car.pattern === 'lightning') {
    return <polygon points="118,52 104,78 116,78 100,104 136,70 120,70" fill="#ffe566" />
  }
  return null
}

export function drawRearCar(
  ctx: CanvasRenderingContext2D,
  car: CarCustomization,
  x: number,
  y: number,
  scale: number,
  upgrades: Upgrades,
  bounce = 0,
): void {
  ctx.save()
  ctx.translate(x, y + bounce)
  ctx.scale(scale, scale)
  const body = bodyColorHex(car.bodyColor)
  ctx.fillStyle = 'rgba(0,0,0,0.4)'
  ctx.beginPath()
  ctx.ellipse(0, 42, 62, 12, 0, 0, Math.PI * 2)
  ctx.fill()
  if (car.spoiler !== 'none') {
    ctx.fillStyle = car.spoiler === 'hyper' ? '#39ff14' : '#1a1a1a'
    ctx.fillRect(-42, -34, 84, 8)
    ctx.fillRect(-36, -28, 8, 16)
    ctx.fillRect(28, -28, 8, 16)
  }
  ctx.fillStyle = body
  ctx.beginPath()
  ctx.moveTo(-58, 8)
  ctx.lineTo(-40, -22)
  ctx.lineTo(40, -22)
  ctx.lineTo(58, 8)
  ctx.lineTo(62, 30)
  ctx.lineTo(-62, 30)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#101820'
  ctx.beginPath()
  ctx.moveTo(-28, -20)
  ctx.lineTo(-20, -32)
  ctx.lineTo(20, -32)
  ctx.lineTo(28, -20)
  ctx.closePath()
  ctx.fill()
  if (car.pattern === 'flames') {
    ctx.fillStyle = '#ff7a18'
    ctx.beginPath()
    ctx.moveTo(-50, 2)
    ctx.quadraticCurveTo(-16, -18, 6, 4)
    ctx.quadraticCurveTo(28, -16, 52, 6)
    ctx.lineTo(46, 16)
    ctx.quadraticCurveTo(0, 2, -46, 16)
    ctx.fill()
  } else if (car.pattern === 'stripes') {
    ctx.fillStyle = '#f4f1ea'
    ctx.fillRect(-10, -22, 7, 50)
    ctx.fillRect(4, -22, 7, 50)
  } else if (car.pattern === 'lightning') {
    ctx.fillStyle = '#ffe566'
    ctx.beginPath()
    ctx.moveTo(6, -20)
    ctx.lineTo(-12, 6)
    ctx.lineTo(0, 6)
    ctx.lineTo(-10, 26)
    ctx.lineTo(16, 0)
    ctx.lineTo(4, 0)
    ctx.closePath()
    ctx.fill()
  } else if (car.pattern === 'checkered') {
    for (let i = 0; i < 6; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#111' : '#f4f1ea'
      ctx.fillRect(28 + (i % 3) * 8, 0 + Math.floor(i / 3) * 8, 8, 8)
    }
  }
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 18px sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(car.number, 0, 18)
  ctx.fillStyle = '#ff3b30'
  ctx.fillRect(-56, 6, 16, 7)
  ctx.fillRect(40, 6, 16, 7)
  const rim = wheelHex(car.wheels)
  for (const wx of [-40, 40]) {
    ctx.fillStyle = '#111'
    ctx.beginPath()
    ctx.ellipse(wx, 32, 14, 12, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = rim
    ctx.beginPath()
    ctx.arc(wx, 32, 8, 0, Math.PI * 2)
    ctx.fill()
  }
  if (upgrades.turbo) {
    ctx.fillStyle = '#ff7a18'
    ctx.beginPath()
    ctx.moveTo(-12, 32)
    ctx.lineTo(0, 54)
    ctx.lineTo(12, 32)
    ctx.fill()
  }
  if (upgrades.sparkleSpeed) {
    ctx.fillStyle = '#ffe566'
    ctx.fillRect(-3, -40, 6, 6)
  }
  ctx.restore()
}
