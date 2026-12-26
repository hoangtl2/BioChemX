export function ReactorGauge({ lives, stimulus, active }: { lives: number; stimulus: string; active: boolean }) {
  const temperature = ['heat', 'cool', 'cool-compress', 'heat-remove'].includes(stimulus)
  const pressure = ['compress', 'expand', 'double', 'pressure', 'argon-v', 'argon-p'].includes(stimulus)
  const label = temperature ? 'Nhiệt độ' : pressure ? 'Áp suất' : ['acid', 'base'].includes(stimulus) ? 'pH / Nồng độ' : 'Nồng độ'
  const low = ['cool-compress', 'cool', 'expand', 'double', 'remove', 'remove-nh3', 'remove-h2', 'remove-steam', 'remove-ethanol', 'absorb', 'dilute', 'barium', 'dry', 'distill'].includes(stimulus)
  const neutral = ['iron', 'surface', 'carbonate', 'oxide', 'grind', 'catalyst', 'pt', 'nickel', 'salt', 'argon-v'].includes(stimulus)
  const angle = neutral ? 0 : low ? -52 : 52
  const color = ['danger', 'danger', 'amber', 'success'][lives]
  return <svg className="eq-gauge" viewBox="0 0 160 116" role="img"
    aria-label={'Độ ổn định ' + lives + '/3'}>
    <path d="M18 94 A66 66 0 1 1 142 94" strokeWidth="9" strokeLinecap="round"
      fill="none" stroke={'var(--accent-' + color + ')'}/>
    {Array.from({ length: 13 }, (_, i) => <path key={i} d="M80 20v8" stroke="currentColor"
      strokeWidth="2" transform={'rotate(' + (i - 6) * 15 + ' 80 71)'}/>)}
    <g style={{ transform: 'rotate(' + angle + 'deg)' }}>
      <path className={active && lives === 1 ? 'eq-tremble' : undefined} d="M76 71L80 30L84 71Z" fill="currentColor"/>
      <circle cx="80" cy="71" r="6" fill="currentColor"/>
    </g>
    <text x="80" y="101" textAnchor="middle" fontSize="13" fill="currentColor">{label}</text>
  </svg>
}
