import type { GameId } from '../subjects/types'

export function Illustration({ game }: { game: GameId }) {
  return <svg className="art" viewBox="0 0 180 180" aria-hidden="true" fill="none"
    stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {game === 'equilibrium' ? <>
      <circle cx="90" cy="80" r="61" fill="var(--bg-surface)"/>
      <path d="M43 80a47 47 0 0 1 94 0" strokeWidth="9" strokeDasharray="3 10"/>
      <path d="M90 80l28-29" strokeWidth="6"/>
      <circle cx="90" cy="80" r="7" fill="currentColor"/>
      <path d="M60 100h60l-9-9m9 21H60l9 9M77 141v13h26v-13M45 154h90"/>
    </> : game === 'electrochem'  ? <>
      <path d="M41 85V39H139V85"/>
      <circle cx="90" cy="39" r="21" fill="var(--bg-surface)"/>
      <path d="M81 31l9 18 9-18M67 120V88Q67 66 90 66T113 88V120" strokeWidth="8"/>
      {[14, 102].map(x => <g key={x} transform={`translate(${x} 0)`}>
        <rect x="5" y="104" width="54" height="46" rx="6" fill="currentColor" opacity=".18"/>
        <path d="M0 82v62q0 10 10 10h44q10 0 10-10V82"/>
        <path d={x === 14 ? 'M27 74v58' : 'M37 74v58'} strokeWidth="11"/>
      </g>)}
    </> : game === 'memory' ? <>
      {[ -1, 1 ].map(side => <g key={side} transform={`translate(${90 + side * 34} 92) rotate(${side * 13})`}>
        <rect x="-33" y="-47" width="66" height="94" rx="10" fill="var(--bg-surface)"/>
        <path d="M5 -25 -16 4H-3L-6 25 16 -5H3Z" fill="currentColor"/>
      </g>)}
      <path d="M90 14V29M67 20l8 12m38-12-8 12M82 159h16"/>
    </> : game === 'domino' ? <>
      <circle cx="90" cy="90" r="77" strokeDasharray="2 9"/>
      {[0, 1, 2].map(i => <g key={i} transform={`translate(${32+i*42} ${50+i*8}) rotate(${i*12} 16 74)`}>
        <rect width="32" height="74" rx="6" fill="var(--bg-surface)"/>
        <path d="M5 37H27"/>
        <circle cx="16" cy="19" r="4" fill="currentColor"/>
        <circle cx="10" cy="49" r="3"/><circle cx="22" cy="62" r="3"/>
      </g>)}
    </> : game === 'boss' ? <>
      <circle cx="90" cy="90" r="78" strokeDasharray="1 8" strokeWidth="2"/>
      <path d="M90 23 147 49V91Q147 129 90 157Q33 129 33 91V49Z" fill="var(--bg-surface)"/>
      <path d="M90 32 139 54V91Q139 123 90 147Q41 123 41 91V54Z" fill="var(--soft)"/>
      <path d="M77 54V77L56 111Q53 120 63 120H117Q127 120 124 111L103 77V54M72 54H108"/>
      <path d="M70 95Q80 89 90 95T110 95L121 114Q121 117 116 117H64Q59 117 59 114Z" fill="currentColor"/>
      <path d="M77 103 85 106M103 103 95 106" stroke="var(--bg-surface)"/>
      <circle cx="91" cy="78" r="4"/><circle cx="113" cy="69" r="2"/>
      <path d="M20 54V72M11 63H29M154 113V133M144 123H164"/>
    </> : game === 'detective' ? <>
      <rect x="8" y="30" width="122" height="90" rx="7" fill="var(--bg-surface)"/>
      <path d="M20 44V105H117M21 60H33L38 88 43 56 51 65 60 63 64 97 72 51 76 62H110"/>
      <g transform="rotate(19 115 100)">
        <path d="M94 43V134a21 21 0 0 0 42 0V43Z" fill="var(--bg-surface)"/>
        <rect x="88" y="34" width="54" height="10" rx="4" fill="var(--bg-surface)"/>
        <path d="M99 96q8-6 16 0t16 0V134a16 16 0 0 1-32 0Z" fill="currentColor"/>
        <path d="M95 60h11m-11 12h6m-6 12h11"/>
        <circle cx="120" cy="76" r="4"/><circle cx="111" cy="120" r="4" stroke="var(--bg-surface)"/>
      </g>
    </> : <>
      <g transform="rotate(-9 85 90)">
        <rect x="26" y="20" width="105" height="138" rx="6" fill="var(--bg-surface)" stroke="var(--text-secondary)"/>
        <path d="M42 42H78M42 64H112M42 79H99M42 94H115M42 109H85M42 134H68" stroke="var(--text-secondary)"/>
        <ellipse cx="76" cy="94" rx="39" ry="13" transform="rotate(5 76 94)"/>
        <path d="m94 125 13 13m0-13-13 13"/>
      </g>
      <path d="m99 111 5-23 45-53q13-5 15 12l-45 53Z" fill="var(--bg-surface)"/>
      <path d="m104 88 15 12 45-53q-2-17-15-12Z" fill="currentColor"/>
      <path d="m134 54 14 11" stroke="var(--bg-surface)"/>
    </>}
  </svg>
}
