import { volts, type Answer, type Item } from './grading'

const blue = 'var(--accent-primary)'
const amber = 'var(--accent-amber)'
const surface = 'var(--bg-surface)'
const green = 'var(--accent-success)'

function Flow({ path, reverse, color }: { path: string; reverse: boolean; color: string }) {
  return <path d={path} stroke={color} strokeWidth="6" strokeDasharray="1 23"
    className="ec-flow" style={{ animationDirection: reverse ? 'reverse' : 'normal' }}/>
}

export function CellDiagram({ item, answer, solved }: { item: Item; answer: Answer; solved: boolean }) {
  const pin = item.mode === 'galvani'
  const wire = 'M76 143V44H344V143'
  const right = answer.electrons === 'anode_to_cathode'
  const positiveRight = answer.ions === 'to_cathode'
  const active = !pin && item.electrodeType === 'active_cu'
  const chlorine = !pin && item.anodeOrder[0] === '\\ce{Cl-}'
  const hydrogen = !pin && item.cathodeOrder[0] === '\\ce{H2O}'
  return <svg viewBox="0 0 420 320" role="img" aria-label={pin ? 'Sơ đồ pin Galvani' : 'Sơ đồ bình điện phân'}
    fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" textAnchor="middle">
    <path d={wire}/>
    {pin && answer.electrons && <Flow path={wire} reverse={!right} color={blue}/>}
    <rect x={pin ? 141 : 110} y="21" width={pin ? 138 : 200} height="46" rx="12" fill={surface}/>
    <text x="210" y="50">{pin ? solved ? volts(item.targetVoltage)+' V' : '— V' : '+ Nguồn một chiều −'}</text>
    {pin && <circle cx="304" cy="44" r="9" className={solved ? 'ec-lit' : ''} fill={solved ? green : surface}/>}
    {pin && answer.electrons && <text x="210" y="92">{right ? 'e⁻ →' : '← e⁻'}</text>}
    {(pin ? [21,241] : [21]).map(x => {
      const w = pin ? 158 : 378
      return <g key={x} transform={`translate(${x} 0)`}>
        <rect x="3" y="181" width={w-6} height="96" rx="12" fill={x === 21 ? green : blue} opacity=".16" stroke="none"/>
        <path d={`M0 146V263q0 18 18 18h${w-36}q18 0 18-18V146`}/>
        <path d={`M4 182h${w-8}`} stroke={blue}/>
        {[205,224,243].map(y => <path key={y} d={`M7 ${y}h12`} opacity=".45"/>)}
      </g>
    })}
    {[76,344].map((x,i) => {
      const pair = pin && item.couples.find(p => p.id === (i ? answer.cathode : answer.anode))
      const gas = !pin && solved && (i ? hydrogen : !active)
      return <g key={x} transform={`translate(${x} 0)`}>
        <rect x="-61" y="103" width="122" height="34" rx="9" fill={surface}/>
        <text y="126">{i ? pin ? 'Cathode (+)' : 'Cathode (−)' : pin ? 'Anode (−)' : 'Anode (+)'}</text>
        <rect x="-12" y="143" width="24" height={active && solved && !i ? 78 : 104} rx="4"
          fill={pair ? blue : active ? amber : 'var(--text-secondary)'} stroke="none"/>
        {gas && [-23,23,-28,30].map((cx,j) => <circle key={j} cx={cx} cy={238-j*14}
          r={4+j%2*2} stroke={blue} className="ec-bubble" style={{ animationDelay: -j*.47+'s' }}/>)}
        {solved && i === 1 && !pin && !gas && <path d="M-15 190v60h30v-60" strokeWidth="7"
          stroke={item.cathodeOrder[0] === '\\ce{Ag+}' ? 'currentColor' : amber}/>}
        <text y="306">{pin ? pair ? pair.metal : '?' : !solved ? active ? 'Cu' : 'Than chì' :
          i ? hydrogen ? 'H₂' : item.cathodeOrder[0] === '\\ce{Ag+}' ? 'Ag bám' : 'Cu bám'
            : active ? 'Cu tan' : chlorine ? 'Cl₂' : 'O₂'}</text>
      </g>
    })}
    {pin ? <>
      <path d="M138 218V165Q138 150 153 150H267Q282 150 282 165V218" strokeWidth="29" stroke="var(--border-strong)"/>
      <path d="M138 218V165Q138 150 153 150H267Q282 150 282 165V218" strokeWidth="24" stroke={surface}/>
      {answer.ions && <>
        <Flow path="M210 145H153Q133 145 133 165V218" reverse={false} color={positiveRight ? amber : blue}/>
        <Flow path="M210 155H267Q277 155 277 165V218" reverse={false} color={positiveRight ? blue : amber}/>
      </>}
      <text x="210" y="125">Cầu muối</text>
      <text x="210" y="201">{item.saltBridge.cation}{answer.ions && (positiveRight ? ' →' : ' ←')}</text>
      <text x="210" y="226">{item.saltBridge.anion}{answer.ions && (positiveRight ? ' ←' : ' →')}</text>
    </> : <>
      <text x="210" y="169">{item.electrolyte}</text>
      {chlorine && <><path d="M210 180V280" strokeDasharray="4 5"/><text x="210" y="306">Màng ngăn</text></>}
    </>}
  </svg>
}
