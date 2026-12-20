import type { RacerAppearance } from '../types'
import { hairHex, helmetHex, jacketHex, skinHex, visorHex } from '../game/defaults'

interface Props {
  racer: RacerAppearance
  size?: number
  framed?: boolean
  talking?: boolean
  showHelmet?: boolean
}

function shade(hex: string, amt: number): string {
  const n = hex.replace('#', '')
  const num = Number.parseInt(n.length === 3 ? n.split('').map((c) => c + c).join('') : n, 16)
  const r = Math.max(0, Math.min(255, ((num >> 16) & 255) + amt))
  const g = Math.max(0, Math.min(255, ((num >> 8) & 255) + amt))
  const b = Math.max(0, Math.min(255, (num & 255) + amt))
  return `rgb(${r}, ${g}, ${b})`
}

function Hair({ racer, uid }: { racer: RacerAppearance; uid: string }) {
  const color = hairHex(racer.hairColor)
  const dark = shade(color, -46)
  const mid = shade(color, -12)
  const light = shade(color, 42)
  switch (racer.hairStyle) {
    case 'buzz':
      return (
        <g>
          <ellipse cx="100" cy="78" rx="46" ry="28" fill={`url(#${uid}-hair)`} />
          <ellipse cx="92" cy="68" rx="28" ry="12" fill={light} opacity="0.28" />
        </g>
      )
    case 'spiky':
      return (
        <g>
          <ellipse cx="100" cy="86" rx="50" ry="32" fill={`url(#${uid}-hair)`} />
          <path d="M54 78 L66 22 L82 74 Z" fill={mid} />
          <path d="M76 70 L98 8 L118 70 Z" fill={light} />
          <path d="M110 72 L136 18 L146 80 Z" fill={dark} />
          <path d="M64 82 L74 38 L86 80 Z" fill={dark} opacity="0.55" />
          <path d="M88 28 L98 14 L104 34" fill="none" stroke={light} strokeWidth="3" opacity="0.5" />
        </g>
      )
    case 'curly':
      return (
        <g>
          <circle cx="66" cy="74" r="20" fill={mid} />
          <circle cx="86" cy="50" r="22" fill={`url(#${uid}-hair)`} />
          <circle cx="116" cy="48" r="23" fill={light} />
          <circle cx="140" cy="74" r="18" fill={dark} />
          <ellipse cx="100" cy="88" rx="52" ry="32" fill={`url(#${uid}-hair)`} />
          <circle cx="78" cy="58" r="8" fill={light} opacity="0.4" />
        </g>
      )
    case 'wavy':
      return (
        <g fill={`url(#${uid}-hair)`}>
          <ellipse cx="100" cy="76" rx="56" ry="38" />
          <path d="M46 94 Q32 156 58 182 Q76 146 72 104" />
          <path d="M154 94 Q170 156 142 182 Q124 146 128 104" />
          <path d="M68 56 Q100 36 134 58" fill="none" stroke={light} strokeWidth="7" opacity="0.38" />
        </g>
      )
    case 'ponytail':
      return (
        <g fill={`url(#${uid}-hair)`}>
          <ellipse cx="100" cy="78" rx="50" ry="32" />
          <path d="M142 86 Q182 122 156 184 Q130 150 126 104" />
          <ellipse cx="150" cy="132" rx="11" ry="24" fill={dark} opacity="0.35" />
        </g>
      )
    default:
      return (
        <g>
          <ellipse cx="100" cy="80" rx="50" ry="32" fill={`url(#${uid}-hair)`} />
          <path d="M58 88 Q70 54 100 50 Q134 54 144 90" fill={dark} opacity="0.28" />
          <path d="M70 62 Q100 48 128 64" fill="none" stroke={light} strokeWidth="5" opacity="0.3" />
        </g>
      )
  }
}

function Face({ racer, uid, talking }: { racer: RacerAppearance; uid: string; talking?: boolean }) {
  const skin = skinHex(racer.skin)
  return (
    <g>
      <ellipse cx="58" cy="112" rx="10" ry="14" fill={`url(#${uid}-skin)`} />
      <ellipse cx="142" cy="112" rx="10" ry="14" fill={`url(#${uid}-skin)`} />
      <ellipse cx="100" cy="108" rx="46" ry="50" fill={`url(#${uid}-skin)`} />
      <ellipse cx="78" cy="124" rx="12" ry="7" fill="#e39a86" opacity="0.38" />
      <ellipse cx="122" cy="124" rx="12" ry="7" fill="#e39a86" opacity="0.38" />
      <ellipse cx="80" cy="108" rx="12" ry="14" fill={`url(#${uid}-eye)`} />
      <ellipse cx="120" cy="108" rx="12" ry="14" fill={`url(#${uid}-eye)`} />
      <circle cx="82" cy="110" r="6.4" fill="#3a2414" />
      <circle cx="122" cy="110" r="6.4" fill="#3a2414" />
      <circle cx="84.4" cy="107.2" r="2.3" fill="#fff" />
      <circle cx="124.4" cy="107.2" r="2.3" fill="#fff" />
      <path d="M66 96 Q80 88 92 96" fill="none" stroke={shade(skin, -55)} strokeWidth="2.6" strokeLinecap="round" />
      <path d="M108 96 Q120 88 134 96" fill="none" stroke={shade(skin, -55)} strokeWidth="2.6" strokeLinecap="round" />
      <ellipse cx="100" cy="126" rx="8" ry="6" fill={shade(skin, -18)} />
      <path
        className="mouth"
        d={talking ? 'M78 142 Q100 168 122 142 Q100 152 78 142' : 'M80 142 Q100 160 120 142'}
        fill={talking ? '#8a3a32' : 'none'}
        stroke="#8a3a32"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
    </g>
  )
}

export function RacerPortrait({ racer, size = 220, framed = true, talking = false, showHelmet = false }: Props) {
  const skin = skinHex(racer.skin)
  const jacket = jacketHex(racer.jacketColor)
  const uid = `p-${racer.skin}-${racer.hairStyle}-${racer.hairColor}-${racer.jacketColor}`
  return (
    <svg
      className={`racer-portrait ${framed ? 'framed' : ''} ${talking ? 'talking' : ''}`}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      role="img"
      aria-label={`${racer.name} portrait`}
    >
      <defs>
        <radialGradient id={`${uid}-skin`} cx="40%" cy="28%" r="72%">
          <stop offset="0%" stopColor={shade(skin, 46)} />
          <stop offset="48%" stopColor={skin} />
          <stop offset="100%" stopColor={shade(skin, -38)} />
        </radialGradient>
        <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0%" stopColor={shade(hairHex(racer.hairColor), 48)} />
          <stop offset="55%" stopColor={hairHex(racer.hairColor)} />
          <stop offset="100%" stopColor={shade(hairHex(racer.hairColor), -36)} />
        </linearGradient>
        <linearGradient id={`${uid}-jacket`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shade(jacket, 46)} />
          <stop offset="50%" stopColor={jacket} />
          <stop offset="100%" stopColor={shade(jacket, -40)} />
        </linearGradient>
        <radialGradient id={`${uid}-eye`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor="#d9e4f2" />
        </radialGradient>
      </defs>
      {framed && (
        <>
          <rect x="4" y="4" width="192" height="192" rx="12" fill="#2a1a10" stroke="#e0b000" strokeWidth="8" />
          <rect x="16" y="16" width="168" height="168" rx="8" fill="#1a120c" />
          <rect x="18" y="18" width="164" height="164" rx="7" fill="none" stroke="#8a6230" strokeWidth="2" />
        </>
      )}
      <ellipse cx="100" cy="198" rx="80" ry="36" fill={`url(#${uid}-jacket)`} />
      <path d="M58 164 Q100 190 142 164 L150 200 L50 200 Z" fill={shade(jacket, -22)} />
      <path d="M78 150 Q100 164 122 150 L126 176 L74 176 Z" fill={shade(jacket, 18)} />
      <rect x="78" y="138" width="44" height="28" rx="12" fill={`url(#${uid}-skin)`} />
      <Hair racer={racer} uid={uid} />
      <Face racer={racer} uid={uid} talking={talking} />
      {showHelmet && (
        <g>
          <path d="M50 92 Q100 14 150 92 L154 114 Q100 66 46 114 Z" fill={helmetHex(racer.helmetColor)} />
          <path d="M60 78 Q100 34 140 78" fill="none" stroke="#fff" strokeWidth="4" opacity="0.3" />
          <rect x="62" y="94" width="76" height="22" rx="10" fill={visorHex(racer.visorColor)} opacity="0.36" />
          <rect x="68" y="98" width="28" height="6" rx="3" fill="#fff" opacity="0.28" />
        </g>
      )}
    </svg>
  )
}

export function RacerBody({ racer, height = 180 }: { racer: RacerAppearance; height?: number }) {
  const skin = skinHex(racer.skin)
  const jacket = jacketHex(racer.jacketColor)
  const uid = `b-${racer.skin}-${racer.hairStyle}-${racer.hairColor}-${racer.jacketColor}`
  return (
    <svg className="racer-body" height={height} viewBox="8 8 144 264" role="img" aria-label={racer.name}>
      <defs>
        <radialGradient id={`${uid}-skin`} cx="38%" cy="28%" r="74%">
          <stop offset="0%" stopColor={shade(skin, 48)} />
          <stop offset="50%" stopColor={skin} />
          <stop offset="100%" stopColor={shade(skin, -36)} />
        </radialGradient>
        <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0.15" y2="1">
          <stop offset="0%" stopColor={shade(hairHex(racer.hairColor), 46)} />
          <stop offset="100%" stopColor={shade(hairHex(racer.hairColor), -34)} />
        </linearGradient>
        <linearGradient id={`${uid}-jacket`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(jacket, 42)} />
          <stop offset="45%" stopColor={jacket} />
          <stop offset="100%" stopColor={shade(jacket, -38)} />
        </linearGradient>
        <linearGradient id={`${uid}-pants`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#2a3d66" />
          <stop offset="100%" stopColor="#121a2c" />
        </linearGradient>
        <radialGradient id={`${uid}-eye`} cx="35%" cy="30%" r="70%">
          <stop offset="0%" stopColor="#fff" />
          <stop offset="100%" stopColor="#d9e4f2" />
        </radialGradient>
        <filter id={`${uid}-soft`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="6" stdDeviation="3.2" floodColor="#000" floodOpacity="0.38" />
        </filter>
      </defs>
      <ellipse cx="80" cy="268" rx="42" ry="9" fill="rgba(0,0,0,0.42)" />
      <g filter={`url(#${uid}-soft)`}>
        <path d="M52 188 Q48 230 54 252 L74 252 Q76 226 72 188 Z" fill={`url(#${uid}-pants)`} />
        <path d="M88 188 Q92 230 86 252 L106 252 Q110 226 108 188 Z" fill={`url(#${uid}-pants)`} />
        <path d="M50 248 Q62 262 76 248 L74 260 L52 260 Z" fill="#f4f1ea" />
        <path d="M84 248 Q96 262 110 248 L108 260 L86 260 Z" fill="#f4f1ea" />
        <path d="M50 256 H76 V264 H50 Z" fill="#1a2740" />
        <path d="M84 256 H110 V264 H84 Z" fill="#1a2740" />
        <path d="M54 250 H70" stroke="#e23b2f" strokeWidth="2.4" />
        <path d="M88 250 H104" stroke="#e23b2f" strokeWidth="2.4" />
        <path d="M46 120 Q80 102 114 120 L122 190 Q80 206 38 190 Z" fill={`url(#${uid}-jacket)`} />
        <path d="M52 124 Q80 112 108 124 L104 140 Q80 130 56 140 Z" fill={shade(jacket, 28)} />
        <path d="M58 118 Q80 132 102 118 L98 128 Q80 138 62 128 Z" fill={shade(jacket, -18)} />
        <path d="M46 128 Q80 118 114 128" fill="none" stroke="#ffe7a8" strokeWidth="3" opacity="0.35" />
        <path d="M54 150 H106" stroke="#ffe566" strokeWidth="5" />
        <path d="M54 162 H106" stroke="#1f6bff" strokeWidth="4" />
        <rect x="74" y="128" width="12" height="62" rx="3" fill={shade(jacket, -30)} />
        <circle cx="80" cy="146" r="2.4" fill="#e0b000" />
        <circle cx="80" cy="162" r="2.4" fill="#e0b000" />
        <circle cx="80" cy="178" r="2.4" fill="#e0b000" />
        <path d="M34 128 Q16 162 30 188 Q48 172 46 136 Z" fill={`url(#${uid}-jacket)`} />
        <path d="M126 128 Q144 162 130 188 Q112 172 114 136 Z" fill={`url(#${uid}-jacket)`} />
        <ellipse cx="30" cy="192" rx="11" ry="10" fill="#1a1a1a" />
        <ellipse cx="130" cy="192" rx="11" ry="10" fill="#1a1a1a" />
        <ellipse cx="30" cy="190" rx="8" ry="7" fill="#2c2c2c" />
        <ellipse cx="130" cy="190" rx="8" ry="7" fill="#2c2c2c" />
        <rect x="68" y="104" width="24" height="18" rx="8" fill={`url(#${uid}-skin)`} />
        <g transform="translate(-20,-18) scale(1.02)">
          <Hair racer={racer} uid={uid} />
          <Face racer={racer} uid={uid} />
        </g>
      </g>
    </svg>
  )
}
