import { useId } from 'react'
import { volts, type Answer, type Item } from './grading'

const blue = 'var(--accent-primary)'
const amber = 'var(--accent-amber)'
const surface = 'var(--bg-surface)'
const green = 'var(--accent-success)'

const gases: Record<string, string | undefined> = { H2: 'H₂', O2: 'O₂', Cl2: 'Cl₂' }

function species(value: string) {
  return value.normalize('NFKC').replace(/\\ce|[{}^\s]|\((aq|g)\)/g, '').replace('−', '-')
}

function Flow({ path, reverse, color }: { path: string; reverse: boolean; color: string }) {
  return <path d={path} stroke={color} strokeWidth="6" strokeDasharray="1 23"
    className="ec-flow" style={{ animationDirection: reverse ? 'reverse' : 'normal' }}/>
}

export function CellDiagram({ item, answer, solved }: { item: Item; answer: Answer; solved: boolean }) {
  const pin = item.mode === 'galvani'
  const wire = 'M76 143V44H344V143'
  const right = answer.electrons === 'anode_to_cathode'
  const positiveRight = answer.ions === 'to_cathode'
  const activeMetal = pin ? '' : item.electrodeType === 'active_cu' ? 'Cu' : item.electrodeType === 'active_ag' ? 'Ag' : ''
  const active = Boolean(activeMetal)
  const gradient = useId()
  const anode = pin ? '' : species(item.anodeOrder[0])
  const cathode = pin ? '' : species(item.cathodeOrder[0])
  const chlorine = anode === 'Cl-' || anode === 'Cl2'
  const halideMembrane = chlorine || anode === 'I-' || anode === 'Br-'
  const anodeGas = active ? undefined : gases[anode] ?? (chlorine ? 'Cl₂' : ['H2O', 'OH-'].includes(anode) ? 'O₂' : undefined)
  const cathodeGas = gases[cathode] ?? (['H2O', 'H+'].includes(cathode) ? 'H₂' : undefined)
  const metal = !cathodeGas && cathode.match(/^([A-Z][a-z]?)(?:\d*\+|\(s\))?$/)?.[1]
  const copper = metal === 'Cu'
  return <svg viewBox="0 0 420 320" role="img" aria-label={pin ? 'Sơ đồ pin Galvani' : 'Sơ đồ bình điện phân'}
    fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" textAnchor="middle">
    <path d={wire}/>
    {pin && solved ? <g className="ec-electrons" aria-hidden="true">
      <path d={wire} stroke={blue} strokeWidth="9"/>
      <path d={wire} stroke="white" strokeWidth="4"/>
    </g> : pin && answer.electrons && <Flow path={wire} reverse={!right} color={blue}/>}
    <rect x={pin ? 141 : 110} y="21" width={pin ? 138 : 200} height="46" rx="12" fill={surface}/>
    <text x="210" y="50">{pin ? solved ? volts(item.targetVoltage)+' V' : '— V' : '+ Nguồn một chiều −'}</text>
    {pin && solved && <circle cx="304" cy="44" r="19" fill={amber} stroke="none" className="ec-halo"/>}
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
      const gas = !pin && solved && (i ? cathodeGas : anodeGas)
      return <g key={x} transform={`translate(${x} 0)`}>
        <rect x="-61" y="103" width="122" height="34" rx="9" fill={surface}/>
        <text y="126">{i ? pin ? 'Cathode (+)' : 'Cathode (−)' : pin ? 'Anode (−)' : 'Anode (+)'}</text>
        <rect x="-12" y="143" width="24" height={active && solved && !i ? 78 : 104} rx="4"
          fill={pair ? blue : activeMetal === 'Cu' ? amber : activeMetal === 'Ag' ? '#94A3B8' : 'var(--text-secondary)'} stroke="none"/>
        {gas && [-20,21,-29,28,-22,19].map((cx,j) =>
          <g key={j} transform={`translate(${cx} 238)`}>
            <circle cy={-j*9} r={3+j%3} stroke={blue} strokeWidth="1.6" fill={surface}
              className="ec-bubble" style={{ animationDelay: -j*.32+'s' }}/>
          </g>)}
        {solved && i === 1 && metal && <>
          <defs>
            <linearGradient id={gradient}>
              <stop stopColor={copper ? '#863719' : '#526477'}/>
              <stop offset=".26" stopColor={copper ? '#ffdec0' : '#fff'}/>
              <stop offset=".6" stopColor={copper ? '#d97740' : '#abbccc'}/>
              <stop offset=".88" stopColor={copper ? '#a34321' : '#65798c'}/>
              <stop offset="1" stopColor={copper ? '#ffbd89' : '#edf6ff'}/>
            </linearGradient>
          </defs>
          <rect className="ec-plating" x="-17" y="186" width="34" height="66" rx="5"
            fill={`url(#${gradient})`} strokeWidth="1.5"/>
        </>}
        <text y="306">{pin ? pair ? pair.metal : '?' : !solved ? activeMetal || 'Than chì' :
          gas || (i && metal ? metal + ' bám' : !i && activeMetal ? activeMetal + ' tan' : !i && anode === 'I-' ? 'I₂' : '')}</text>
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
      {halideMembrane && <><path d="M210 180V280" strokeDasharray="4 5"/><text x="210" y="306">Màng ngăn</text></>}
    </>}
  </svg>
}
