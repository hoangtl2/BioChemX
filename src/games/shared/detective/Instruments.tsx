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
  const ions = [...fragments, { mz: molarMass, intensity: 100, note: 'Ion phân tử' }]
  const max = Math.max(...ions.map(f => f.mz))
  return <article>
    <h3>Phổ MS</h3>
    <strong className="dl-mass font-lab-mono">M = {molarMass} g/mol</strong>
    <svg className="dl-plot" role="img" aria-label="Phổ MS theo m/z" viewBox="0 0 560 165">
      <path d="M24 10V126H540" fill="none" stroke="currentColor"/>
      <text x="24" y="151">0</text><text x="280" y="151">m/z</text>
      {ions.map(({mz,intensity,note},i) => <g key={i} transform={`translate(${24 + 480*mz/max} 126)`}>
        <title>{mz} · {note}</title>
        <rect y={-intensity} height={intensity} x="-2" width="4"
          fill={i === fragments.length ? 'var(--accent-primary)' : 'currentColor'}/>
        <text y={-intensity-7}>{mz}</text>
      </g>)}
    </svg>
  </article>
}

export function Tube({ visualEffect: effect, colorHex = 'var(--accent-primary)' }: ReagentOutcome) {
  const id = useId()
  return <svg width="76" height="132" viewBox="0 0 76 132" role="img" aria-label="Ống nghiệm">
    <defs><linearGradient id={id}>
      <stop stopColor="var(--text-secondary)"/><stop offset=".38" stopColor="white"/>
      <stop offset=".7" stopColor={colorHex}/><stop offset="1" stopColor="var(--text-secondary)"/>
    </linearGradient></defs>
    <path d="M2 116H74V126H2Z M6 40H70V48H6Z" fill="var(--border-strong)"/>
    <path d="M20 10V94a18 18 0 0 0 36 0V10Z" stroke="currentColor" strokeWidth="2"
      fill={effect === 'mirror' ? `url(#${id})` : 'var(--bg-surface)'}/>
    <path d="M22 57Q38 61 54 57V94a16 16 0 0 1-32 0Z"
      fill={effect === 'none' ? 'var(--border-subtle)' : colorHex}
      opacity={effect === 'precipitate' ? .28 : .85}/>
    {effect === 'precipitate' && <path d="M22 90l9 -4 9 3 14 -4V94a16 16 0 0 1-32 0Z" fill={colorHex} stroke="var(--text-secondary)"/>}
    {effect === 'gas' && [84,70,55,39,22].map((y,i) =>
      <circle key={y} className="dl-gas" cx={i%2 ? 33 : 44} cy={y} r={3+i%3} fill="none" stroke="currentColor"/>)}
    <path d="M26 18V96" stroke="white" strokeOpacity=".6" strokeWidth="4"/>
    <path d="M16 9H60M47 24h9m-6 8h6m-9 8h9m-6 8h6" stroke="currentColor" strokeWidth="2"/>
  </svg>
}
