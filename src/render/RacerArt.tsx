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
  const dark = shade(color, -40)
  const light = shade(color, 36)
  switch (racer.hairStyle) {
    case 'buzz':
      return (
        <g>
          <ellipse cx="100" cy="78" rx="44" ry="26" fill={`url(#${uid}-hair)`} />
          <ellipse cx="100" cy="70" rx="36" ry="14" fill={light} opacity="0.28" />
        </g>
      )
    case 'spiky':
      return (
        <g>
          <ellipse cx="100" cy="84" rx="48" ry="30" fill={`url(#${uid}-hair)`} />
          <polygon points="58,74 68,26 84,70" fill={color} />
          <polygon points="80,64 100,12 116,64" fill={light} />
          <polygon points="112,68 134,24 142,76" fill={dark} />
          <polygon points="70,78 78,40 88,76" fill={dark} opacity="0.5" />
        </g>
      )
    case 'curly':
      return (
        <g fill={`url(#${uid}-hair)`}>
          <circle cx="68" cy="72" r="18" />
          <circle cx="88" cy="52" r="20" />
          <circle cx="116" cy="50" r="21" />
          <circle cx="138" cy="72" r="17" />
          <ellipse cx="100" cy="86" rx="50" ry="30" />
          <circle cx="78" cy="60" r="8" fill={light} opacity="0.35" />
        </g>
      )
    case 'wavy':
      return (
        <g fill={`url(#${uid}-hair)`}>
          <ellipse cx="100" cy="76" rx="54" ry="36" />
          <path d="M48 92 Q36 150 58 176 Q74 142 70 102" />
          <path d="M152 92 Q166 150 142 176 Q126 142 130 102" />
          <path d="M70 58 Q100 40 132 60" fill="none" stroke={light} strokeWidth="6" opacity="0.35" />
        </g>
      )
    case 'ponytail':
      return (
        <g fill={`url(#${uid}-hair)`}>
          <ellipse cx="100" cy="78" rx="48" ry="30" />
          <path d="M140 84 Q176 118 154 176 Q132 146 128 102" />
          <ellipse cx="148" cy="128" rx="10" ry="22" fill={dark} opacity="0.35" />
        </g>
      )
    default:
      return (
        <g>
          <ellipse cx="100" cy="80" rx="48" ry="30" fill={`url(#${uid}-hair)`} />
          <path d="M62 86 Q70 58 100 54 Q132 58 140 88" fill={dark} opacity="0.25" />
        </g>
      )
  }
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
        <radialGradient id={`${uid}-skin`} cx="42%" cy="32%" r="70%">
          <stop offset="0%" stopColor={shade(skin, 38)} />
          <stop offset="55%" stopColor={skin} />
          <stop offset="100%" stopColor={shade(skin, -32)} />
        </radialGradient>
        <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(hairHex(racer.hairColor), 40)} />
          <stop offset="100%" stopColor={shade(hairHex(racer.hairColor), -28)} />
        </linearGradient>
        <linearGradient id={`${uid}-jacket`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={shade(jacket, 40)} />
          <stop offset="50%" stopColor={jacket} />
          <stop offset="100%" stopColor={shade(jacket, -36)} />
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
      <ellipse cx="100" cy="198" rx="78" ry="34" fill={`url(#${uid}-jacket)`} />
      <path d="M62 168 Q100 188 138 168 L146 200 L54 200 Z" fill={shade(jacket, -20)} />
      <rect x="78" y="136" width="44" height="30" rx="12" fill={`url(#${uid}-skin)`} />
      <Hair racer={racer} uid={uid} />
      <ellipse cx="100" cy="104" rx="46" ry="52" fill={`url(#${uid}-skin)`} />
      <ellipse cx="70" cy="118" rx="10" ry="6" fill="#e39a86" opacity="0.35" />
      <ellipse cx="130" cy="118" rx="10" ry="6" fill="#e39a86" opacity="0.35" />
      <ellipse cx="78" cy="106" rx="11" ry="13" fill={`url(#${uid}-eye)`} />
      <ellipse cx="122" cy="106" rx="11" ry="13" fill={`url(#${uid}-eye)`} />
      <circle cx="80" cy="108" r="6.2" fill="#3a2414" />
      <circle cx="124" cy="108" r="6.2" fill="#3a2414" />
      <circle cx="82.4" cy="105.4" r="2.2" fill="#fff" />
      <circle cx="126.4" cy="105.4" r="2.2" fill="#fff" />
      <path d="M66 96 Q78 90 90 96" fill="none" stroke={shade(skin, -50)} strokeWidth="2.4" strokeLinecap="round" />
      <path d="M110 96 Q122 90 134 96" fill="none" stroke={shade(skin, -50)} strokeWidth="2.4" strokeLinecap="round" />
      <ellipse cx="100" cy="124" rx="8" ry="6" fill={shade(skin, -18)} />
      <path
        className="mouth"
        d={talking ? 'M80 140 Q100 164 120 140 Q100 150 80 140' : 'M82 140 Q100 156 118 140'}
        fill={talking ? '#8a3a32' : 'none'}
        stroke="#8a3a32"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      {showHelmet && (
        <g>
          <path d="M52 90 Q100 18 148 90 L152 112 Q100 68 48 112 Z" fill={helmetHex(racer.helmetColor)} />
          <path d="M60 78 Q100 36 140 78" fill="none" stroke="#fff" strokeWidth="4" opacity="0.28" />
          <rect x="62" y="92" width="76" height="22" rx="10" fill={visorHex(racer.visorColor)} opacity="0.38" />
          <rect x="68" y="96" width="28" height="6" rx="3" fill="#fff" opacity="0.28" />
        </g>
      )}
    </svg>
  )
}

export function RacerBody({ racer, height = 180 }: { racer: RacerAppearance; height?: number }) {
  const skin = skinHex(racer.skin)
  const jacket = jacketHex(racer.jacketColor)
  const uid = `b-${racer.skin}-${racer.hairStyle}-${racer.jacketColor}`
  return (
    <svg className="racer-body" height={height} viewBox="0 0 140 250" role="img" aria-label={racer.name}>
      <defs>
        <radialGradient id={`${uid}-skin`} cx="40%" cy="30%" r="70%">
          <stop offset="0%" stopColor={shade(skin, 36)} />
          <stop offset="100%" stopColor={shade(skin, -28)} />
        </radialGradient>
        <linearGradient id={`${uid}-hair`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(hairHex(racer.hairColor), 36)} />
          <stop offset="100%" stopColor={shade(hairHex(racer.hairColor), -30)} />
        </linearGradient>
        <linearGradient id={`${uid}-jacket`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={shade(jacket, 34)} />
          <stop offset="100%" stopColor={shade(jacket, -30)} />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="240" rx="34" ry="8" fill="rgba(0,0,0,0.38)" />
      <path d="M48 168 Q46 210 50 226 L64 226 Q66 200 64 168 Z" fill="#1a2740" />
      <path d="M76 168 Q78 210 74 226 L90 226 Q92 200 90 168 Z" fill="#1a2740" />
      <path d="M46 222 Q56 230 68 222 L66 232 L48 232 Z" fill="#3a2414" />
      <path d="M74 222 Q84 230 96 222 L94 232 L76 232 Z" fill="#3a2414" />
      <path d="M38 104 Q70 90 102 104 L108 170 Q70 184 32 170 Z" fill={`url(#${uid}-jacket)`} />
      <path d="M42 112 Q70 104 98 112" fill="none" stroke={shade(jacket, 40)} strokeWidth="4" opacity="0.45" />
      <path d="M50 130 Q70 146 90 130" fill="none" stroke="#ffb703" strokeWidth="5" />
      <rect x="64" y="112" width="12" height="54" rx="3" fill={shade(jacket, -28)} />
      <circle cx="70" cy="128" r="2.2" fill="#e0b000" />
      <circle cx="70" cy="142" r="2.2" fill="#e0b000" />
      <path d="M30 116 Q18 148 32 168 Q46 154 44 122 Z" fill={`url(#${uid}-jacket)`} />
      <path d="M110 116 Q122 148 108 168 Q94 154 96 122 Z" fill={`url(#${uid}-jacket)`} />
      <ellipse cx="32" cy="170" rx="9" ry="8" fill={`url(#${uid}-skin)`} />
      <ellipse cx="108" cy="170" rx="9" ry="8" fill={`url(#${uid}-skin)`} />
      <rect x="58" y="90" width="24" height="18" rx="8" fill={`url(#${uid}-skin)`} />
      <g transform="translate(-30,-10) scale(0.92)">
        <Hair racer={racer} uid={uid} />
        <ellipse cx="100" cy="104" rx="40" ry="44" fill={`url(#${uid}-skin)`} />
        <ellipse cx="72" cy="116" rx="8" ry="5" fill="#e39a86" opacity="0.35" />
        <ellipse cx="128" cy="116" rx="8" ry="5" fill="#e39a86" opacity="0.35" />
        <ellipse cx="84" cy="106" rx="9" ry="11" fill="#fff" />
        <ellipse cx="116" cy="106" rx="9" ry="11" fill="#fff" />
        <circle cx="86" cy="108" r="5" fill="#3a2414" />
        <circle cx="118" cy="108" r="5" fill="#3a2414" />
        <circle cx="88" cy="105.6" r="1.8" fill="#fff" />
        <circle cx="120" cy="105.6" r="1.8" fill="#fff" />
        <path d="M74 96 Q84 90 94 96" fill="none" stroke={shade(skin, -50)} strokeWidth="2.2" />
        <path d="M106 96 Q116 90 126 96" fill="none" stroke={shade(skin, -50)} strokeWidth="2.2" />
        <ellipse cx="100" cy="122" rx="6" ry="4.5" fill={shade(skin, -16)} />
        <path d="M86 130 Q100 142 114 130" fill="none" stroke="#8a3a32" strokeWidth="3" strokeLinecap="round" />
      </g>
    </svg>
  )
}
