import type { CarCustomization, Upgrades } from '../types'
import { bodyColorHex, wheelHex } from '../game/defaults'

interface Props {
  car: CarCustomization
  upgrades?: Upgrades
  width?: number
  view?: 'side' | 'rear'
}

export function SuperCar({ car, upgrades, width = 280, view = 'side' }: Props) {
  const body = bodyColorHex(car.bodyColor)
  const rim = wheelHex(car.wheels)
  const accent = car.bodyColor === 'solar-yellow' || car.bodyColor === 'pearl-white' ? '#e23b2f' : '#ffb703'
  if (view === 'rear') {
    return (
      <svg className="super-car rear" width={width} viewBox="0 0 220 140" role="img" aria-label="supercar rear view">
        <defs>
          <linearGradient id={`body-r-${car.bodyColor}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.28" />
            <stop offset="40%" stopColor={body} />
            <stop offset="100%" stopColor="#000000" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <ellipse cx="110" cy="128" rx="70" ry="8" fill="rgba(0,0,0,0.35)" />
        {car.spoiler !== 'none' && <rect x="62" y="34" width="96" height="10" rx="3" fill={car.spoiler === 'hyper' ? '#39ff14' : '#222'} />}
        <path d="M40 88 L58 48 L162 48 L180 88 L188 112 L32 112 Z" fill={body} stroke="#111" strokeWidth="3" />
        <path d="M40 88 L58 48 L162 48 L180 88 L188 112 L32 112 Z" fill={`url(#body-r-${car.bodyColor})`} />
        <rect x="70" y="56" width="80" height="22" rx="6" fill="#1b2838" />
        <rect x="48" y="92" width="28" height="10" rx="3" fill="#ff3b30" />
        <rect x="144" y="92" width="28" height="10" rx="3" fill="#ff3b30" />
        <text x="110" y="86" textAnchor="middle" fontSize="22" fontWeight="800" fill="#fff" stroke="#111" strokeWidth="0.6">
          {car.number}
        </text>
        <circle cx="58" cy="112" r="16" fill="#1a1a1a" />
        <circle cx="162" cy="112" r="16" fill="#1a1a1a" />
        <circle cx="58" cy="112" r="9" fill={rim} />
        <circle cx="162" cy="112" r="9" fill={rim} />
        {upgrades?.turbo && <path d="M96 118 L110 136 L124 118" fill="#ff7a18" />}
      </svg>
    )
  }

  return (
    <svg className="super-car side" width={width} viewBox="0 0 240 130" role="img" aria-label="custom supercar">
      <defs>
        <linearGradient id={`body-s-${car.bodyColor}-${car.pattern}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
          <stop offset="45%" stopColor={body} />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.28" />
        </linearGradient>
      </defs>
      <ellipse cx="120" cy="118" rx="90" ry="8" fill="rgba(0,0,0,0.3)" />
      {car.spoiler !== 'none' && <rect x="176" y="50" width="28" height="6" rx="2" fill={car.spoiler === 'hyper' ? '#39ff14' : '#1a1a1a'} />}
      <path d="M28 86 L48 58 L92 46 L150 46 L188 62 L214 86 L214 98 L28 98 Z" fill={body} stroke="#111" strokeWidth="3" />
      <path d="M28 86 L48 58 L92 46 L150 46 L188 62 L214 86 L214 98 L28 98 Z" fill={`url(#body-s-${car.bodyColor}-${car.pattern})`} />
      <path d="M92 50 L112 34 L150 34 L168 50 Z" fill="#1b2838" />
      {car.pattern === 'flames' && <path d="M70 78 C90 50 110 86 130 58 C140 80 160 62 176 78 C150 92 120 86 70 90 Z" fill={accent} />}
      {car.pattern === 'stripes' && (
        <g fill="#f4f1ea">
          <rect x="78" y="62" width="10" height="42" rx="2" />
          <rect x="94" y="62" width="10" height="42" rx="2" />
        </g>
      )}
      <text x="128" y="82" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff" stroke="#111" strokeWidth="0.5">
        {car.number}
      </text>
      <circle cx="70" cy="100" r="16" fill="#1a1a1a" />
      <circle cx="176" cy="100" r="16" fill="#1a1a1a" />
      <circle cx="70" cy="100" r="9" fill={rim} />
      <circle cx="176" cy="100" r="9" fill={rim} />
      {upgrades?.stuntWings && <path d="M40 70 L20 58 L44 78" fill="#7ad7ff" />}
    </svg>
  )
}
