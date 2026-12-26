import { useId, useState } from 'react'
import type { DetectiveCase, IrPeak, MsData, ReagentOutcome } from '../../../domain/schemas'
import { ImageLightbox } from '../../../components/ImageLightbox'

const profiles = {
  mạnh: [88, 30], 'trung bình': [52, 21], rộng: [74, 155], nhọn: [67, 15],
}
const x = (wave: number) => 30 + (4000 - wave) / 7
function depth(peak: IrPeak, wave: number) {
  const [height, width] = profiles[peak.intensity]
  return height * Math.exp(-0.5 * ((wave - peak.wavenumber) / width) ** 2)
}

export function Infrared({ irPeaks: peaks, irImage, subject }: DetectiveCase & { subject: string }) {
  const [selected, select] = useState(0)
  const active = peaks[selected]
  const trace = Array.from({ length: 1001 }, (_, i) => {
    const wave = 4000 - i * 3.5
    return x(wave) + ',' + (18 + Math.max(0, ...peaks.map(p => depth(p, wave)))).toFixed(2)
  })
  return <article>
    <h3>Phổ IR · Độ truyền qua</h3>
    {active && <output className="dl-tag font-lab-mono">{active.wavenumber} cm⁻¹ · {active.bond}</output>}
    <svg className="dl-plot" viewBox="0 0 560 158" role="img" aria-label="Phổ IR từ 4000 đến 500 cm⁻¹">
      {[4000,3000,2000,1000,500].map(w => <g key={w}>
        <path stroke="var(--border-strong)" d={`M${x(w)} 8v114`}/>
        <text x={x(w)} y="147">{w}</text>
      </g>)}
      <polyline points={trace.join(' ')} stroke="var(--accent-primary)" strokeWidth="3" fill="none"/>
      {peaks.map((p,i) => <g key={i} onPointerEnter={() => select(i)}>
        <title>{p.wavenumber} cm⁻¹ · {p.bond}</title>
        <circle cx={x(p.wavenumber)} cy={18 + depth(p,p.wavenumber)} r="6"
          fill={selected === i ? 'var(--accent-amber)' : 'var(--accent-primary)'}/>
        <rect x={x(p.wavenumber)-6} width="12" height="120" fill="transparent"/>
      </g>)}
    </svg>
    <table><thead><tr><th>cm⁻¹</th><th>Liên kết</th><th>Cường độ</th></tr></thead>
      <tbody>{peaks.map((p,i) => <tr key={i} onMouseEnter={() => select(i)}>
        <td><button className="font-lab-mono" aria-pressed={selected === i} onClick={() => select(i)}>{p.wavenumber}</button></td>
        <td>{p.bond}</td><td>{p.intensity}</td>
      </tr>)}</tbody>
    </table>
    {irImage && <ImageLightbox src={irImage.startsWith('./') || irImage.startsWith('http') ? irImage : `./data/${subject}/${irImage}`} alt="Phổ IR thực nghiệm"/>}
  </article>
}

export function MassSpectrum({ molarMass, fragments = [] }: MsData) {
  const ions = [...fragments, { mz: molarMass, intensity: 100, note: 'Ion phân tử (M⁺)' }]
  const [index, select] = useState(0)
  const selected = index < ions.length ? index : 0
  const active = fragments.length > 0 ? ions[selected] : undefined
  const max = Math.max(...ions.map(f => f.mz))
  return <article>
    <h3>Phổ MS</h3>
    <strong className="dl-mass font-lab-mono">M = {molarMass} g/mol</strong>
    {active && <output className="dl-tag font-lab-mono" style={{ marginTop: 8 }}>
      m/z = {active.mz} · {active.note ?? 'Mảnh ion'}
    </output>}
    <svg className="dl-plot" role="img" aria-label="Phổ MS theo m/z" viewBox="0 0 560 165">
      <path d="M24 10V126H540" fill="none" stroke="currentColor"/>
      <text x="24" y="151">0</text><text x="280" y="151">m/z</text>
      {ions.map(({mz,intensity,note},i) => <g key={i} transform={`translate(${24 + 480*mz/max} 126)`}
        onPointerEnter={active && (() => select(i))} onClick={active && (() => select(i))}>
        <title>{mz} · {note ?? 'Mảnh ion'}</title>
        <rect y={-intensity} height={intensity} x="-2" width="4"
          fill={active && selected === i ? 'var(--accent-amber)' :
            i === fragments.length ? 'var(--accent-primary)' : 'currentColor'}/>
        <text y={-intensity-7}>{mz}</text>
        {active && <rect x="-10" y="-120" width="20" height="120" fill="transparent" cursor="pointer"/>}
      </g>)}
    </svg>
    {active && <table><thead><tr><th>m/z</th><th>Mảnh ion</th><th>Cường độ</th></tr></thead>
      <tbody>{ions.map((ion,i) => <tr key={i} onMouseEnter={() => select(i)}>
        <td><button type="button" className="font-lab-mono" aria-pressed={selected === i} onClick={() => select(i)}>{ion.mz}</button></td>
        <td>{ion.note ?? 'Mảnh ion'}</td><td>{i === fragments.length ? 'M⁺' : ion.intensity + '%'}</td>
      </tr>)}</tbody>
    </table>}
  </article>
}

export function Tube({ visualEffect: effect, colorHex }: ReagentOutcome) {
  const id = useId()
  const liquid = colorHex ?? (effect === 'none' ? 'var(--border-strong)' : 'var(--accent-primary)')
  const mirror = effect === 'mirror'
  return <svg width="76" height="132" viewBox="0 0 76 132" role="img" aria-label="Ống nghiệm">
    <defs>
      <clipPath id={id}><path d="M22 11H54V94a16 16 0 0 1-32 0Z"/></clipPath>
      <linearGradient id={id + '-silver'}>
        <stop stopColor="#475569"/><stop offset=".28" stopColor="#fff"/>
        <stop offset=".48" stopColor={colorHex ?? '#cbd5e1'}/>
        <stop offset=".8" stopColor="#64748b"/><stop offset="1" stopColor="#f1f5f9"/>
      </linearGradient>
    </defs>
    <path d="M2 116H74V126H2Z M6 40H70V48H6Z" fill="var(--border-strong)"/>
    <path d="M20 10V94a18 18 0 0 0 36 0V10Z" stroke="currentColor" strokeWidth="2"
      fill={mirror ? `url(#${id}-silver)` : 'var(--bg-surface)'}/>
    <g clipPath={`url(#${id})`}>
      <g className="dl-fill" fill={liquid} opacity={mirror || effect === 'precipitate' ? .24 : .85}>
        <path d="M22 57H54V112H22Z"/>
        <ellipse cx="38" cy="57" rx="16" ry="3" stroke="var(--text-secondary)"/>
        <ellipse cx="38" cy="56" rx="13" ry="1.6" fill="white" opacity=".45"/>
      </g>
      {mirror && <path className="dl-glint" d="M12 72L64 28V44L12 88Z" fill="white" opacity=".65"/>}
      {effect === 'precipitate' && <g fill={liquid} stroke="var(--text-secondary)" strokeWidth=".6">
        {Array.from({ length: 24 }, (_, i) =>
          <circle key={i} className="dl-grain" cx={25 + (i * 11) % 27} cy={106 - Math.floor(i / 6) * 4 - i % 3}
            r={2 + i % 3 * .4} style={{ animationDelay: 220 + i * 19 + 'ms' }}/>)}
      </g>}
      {effect === 'gas' && [94,81,68,54,40,25].map((y,i) =>
        <circle key={y} className="dl-gas" cx={i%2 ? 33 : 44} cy={y} r={2+i%3}
          style={{ animationDelay: -i * 240 + 'ms', transformOrigin: `38px ${y}px` }}
          fill="white" fillOpacity=".42" stroke="var(--text-secondary)"/>)}
    </g>
    <path d="M26 18V96" stroke="white" strokeOpacity=".6" strokeWidth="4"/>
    <path d="M16 9H60M47 24h9m-6 8h6m-9 8h9m-6 8h6" stroke="currentColor" strokeWidth="2"/>
  </svg>
}
