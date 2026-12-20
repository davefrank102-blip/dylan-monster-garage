import type { RacerAppearance } from '../types'
import { hairHex, helmetHex, jacketHex, skinHex, visorHex } from '../game/defaults'

interface Props {
  racer: RacerAppearance
  size?: number
  framed?: boolean
  talking?: boolean
  showHelmet?: boolean
}

function Hair({ racer }: { racer: RacerAppearance }) {
  const color = hairHex(racer.hairColor)
  switch (racer.hairStyle) {
    case 'buzz':
      return <ellipse cx="100" cy="78" rx="46" ry="28" fill={color} />
    case 'spiky':
      return (
        <g fill={color}>
          <ellipse cx="100" cy="82" rx="48" ry="30" />
          <polygon points="62,70 70,28 82,68" />
          <polygon points="84,62 100,18 112,62" />
          <polygon points="114,66 132,30 138,74" />
        </g>
      )
    case 'curly':
      return (
        <g fill={color}>
          <circle cx="70" cy="70" r="18" />
          <circle cx="92" cy="54" r="20" />
          <circle cx="118" cy="56" r="20" />
          <circle cx="136" cy="74" r="16" />
          <ellipse cx="100" cy="84" rx="48" ry="28" />
        </g>
      )
    case 'wavy':
      return (
        <g fill={color}>
          <ellipse cx="100" cy="78" rx="52" ry="34" />
          <path d="M50 90 Q40 150 58 168 Q70 140 68 100" />
          <path d="M150 90 Q162 150 142 168 Q130 140 132 100" />
        </g>
      )
    case 'ponytail':
      return (
        <g fill={color}>
          <ellipse cx="100" cy="78" rx="48" ry="30" />
          <path d="M138 86 Q170 120 150 168 Q132 140 128 100" />
        </g>
      )
    default:
      return <ellipse cx="100" cy="80" rx="48" ry="30" fill={color} />
  }
}

export function RacerPortrait({ racer, size = 220, framed = true, talking = false, showHelmet = false }: Props) {
  const skin = skinHex(racer.skin)
  const jacket = jacketHex(racer.jacketColor)
  return (
    <svg
      className={`racer-portrait ${framed ? 'framed' : ''} ${talking ? 'talking' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${racer.name} portrait`}
    >
      {framed && (
        <>
          <rect x="4" y="4" width="192" height="192" rx="10" fill="#3a2414" stroke="#d4a017" strokeWidth="8" />
          <rect x="16" y="16" width="168" height="168" rx="6" fill="#1b2838" />
        </>
      )}
      <ellipse cx="100" cy="188" rx="70" ry="28" fill={jacket} />
      <rect x="78" y="138" width="44" height="28" rx="10" fill={skin} />
      <Hair racer={racer} />
      <ellipse cx="100" cy="104" rx="46" ry="50" fill={skin} />
      <ellipse cx="78" cy="108" rx="8" ry="10" fill="#fff" />
      <ellipse cx="122" cy="108" rx="8" ry="10" fill="#fff" />
      <circle cx="80" cy="110" r="4.5" fill="#2a1a10" />
      <circle cx="124" cy="110" r="4.5" fill="#2a1a10" />
      <ellipse cx="100" cy="128" rx="10" ry="6" fill="#e39a86" />
      <path
        className="mouth"
        d={talking ? 'M82 142 Q100 162 118 142' : 'M84 142 Q100 154 116 142'}
        fill="none"
        stroke="#8a3a32"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {showHelmet && (
        <g>
          <path d="M54 88 Q100 22 146 88 L150 108 Q100 70 50 108 Z" fill={helmetHex(racer.helmetColor)} />
          <rect x="64" y="92" width="72" height="20" rx="8" fill={visorHex(racer.visorColor)} opacity="0.88" />
        </g>
      )}
    </svg>
  )
}

export function RacerBody({ racer, height = 180 }: { racer: RacerAppearance; height?: number }) {
  const skin = skinHex(racer.skin)
  const jacket = jacketHex(racer.jacketColor)
  return (
    <svg className="racer-body" height={height} viewBox="0 0 120 220" role="img" aria-label={racer.name}>
      <ellipse cx="60" cy="210" rx="28" ry="8" fill="rgba(0,0,0,0.35)" />
      <rect x="40" y="152" width="14" height="50" rx="6" fill="#1d2a44" />
      <rect x="66" y="152" width="14" height="50" rx="6" fill="#1d2a44" />
      <rect x="34" y="98" width="52" height="60" rx="16" fill={jacket} />
      <path d="M40 118 Q60 132 80 118" fill="#ffb703" opacity="0.85" />
      <rect x="22" y="106" width="16" height="38" rx="8" fill={jacket} />
      <rect x="82" y="106" width="16" height="38" rx="8" fill={jacket} />
      <circle cx="30" cy="146" r="8" fill={skin} />
      <circle cx="90" cy="146" r="8" fill={skin} />
      <rect x="50" y="86" width="20" height="16" rx="6" fill={skin} />
      <g transform="translate(-40,-22) scale(0.82)">
        <Hair racer={racer} />
        <ellipse cx="100" cy="104" rx="38" ry="42" fill={skin} />
        <ellipse cx="86" cy="106" rx="6" ry="7" fill="#fff" />
        <ellipse cx="114" cy="106" rx="6" ry="7" fill="#fff" />
        <circle cx="87" cy="107" r="3.2" fill="#2a1a10" />
        <circle cx="115" cy="107" r="3.2" fill="#2a1a10" />
        <path d="M88 126 Q100 136 112 126" fill="none" stroke="#8a3a32" strokeWidth="3" />
      </g>
    </svg>
  )
}
