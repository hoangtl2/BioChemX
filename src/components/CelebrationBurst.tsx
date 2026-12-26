import './science.css'

const colors = ['var(--subject-chem)', 'var(--accent-success)', 'var(--accent-amber)']

export function CelebrationBurst() {
  return <svg className="celebration-burst" aria-hidden="true" viewBox="-100 -100 200 200">
    {Array.from({ length: 18 }, (_, i) =>
      <g key={i} transform={`rotate(${i * 20})`} color={colors[i % colors.length]}>
        <g className="celebration-ray" style={{ animationDelay: (i % 2) * 70 + 'ms' }}>
          <path d="M0 -43V-60" stroke="currentColor" strokeLinecap="round" strokeWidth="3"/>
          <circle cy={i % 2 ? -76 : -88} r="3" fill="currentColor"/>
        </g>
      </g>)}
  </svg>
}
