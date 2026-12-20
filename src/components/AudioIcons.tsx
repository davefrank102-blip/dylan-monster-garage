export function RepeatIcon() {
  return (
    <svg className="audio-icon" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="repeat-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffe7a8" />
          <stop offset="100%" stopColor="#c98412" />
        </linearGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill="#3a2414" stroke="#e0b000" strokeWidth="3" />
      <path d="M18 28c8-12 24-12 30-2" fill="none" stroke="url(#repeat-gold)" strokeWidth="5" strokeLinecap="round" />
      <polygon points="46,18 54,28 42,30" fill="#ffe7a8" />
      <path d="M46 36c-8 12-24 12-30 2" fill="none" stroke="url(#repeat-gold)" strokeWidth="5" strokeLinecap="round" />
      <polygon points="18,46 10,36 22,34" fill="#ffe7a8" />
    </svg>
  )
}

export function MuteIcon({ muted }: { muted: boolean }) {
  return (
    <svg className="audio-icon" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="32" cy="32" r="28" fill={muted ? '#4a1818' : '#1a3a28'} stroke="#e0b000" strokeWidth="3" />
      <polygon points="16,26 26,26 38,16 38,48 26,38 16,38" fill="#ffe7a8" />
      {muted ? (
        <>
          <path d="M44 24 L56 40" stroke="#ff4d4d" strokeWidth="5" strokeLinecap="round" />
          <path d="M56 24 L44 40" stroke="#ff4d4d" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <path d="M44 24c4 4 4 12 0 16" fill="none" stroke="#7CFF2A" strokeWidth="4" strokeLinecap="round" />
          <path d="M50 18c8 8 8 20 0 28" fill="none" stroke="#7CFF2A" strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </svg>
  )
}

export function JumpIcon() {
  return (
    <svg className="jump-icon" viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 10 L50 32 H40 V52 H24 V32 H14 Z" fill="#ffe566" stroke="#1a0d08" strokeWidth="3" strokeLinejoin="round" />
      <path d="M18 56 H46" stroke="#ff7a18" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
