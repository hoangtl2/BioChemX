import { CelebrationBurst } from '../../../components/CelebrationBurst'
import { useEffect, useState } from 'react'
import { renderChemInline } from '../../../components/ChemText'
import type { PackEntry, ElectrochemPack } from '../../../domain/schemas'
import { contentRepository, playSound, progressStore } from '../../../services'
import { blank, errors, points, volts, type Answer, type Item } from './grading'
import { CellDiagram } from './CellDiagram'
import './electrochem.css'

export default function ElectrochemGame() {
  const [packs, setPacks] = useState<PackEntry[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [pack, setPack] = useState<ElectrochemPack>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    fail(false)
    let active = true
    contentRepository.getManifest('chem').then(m => {
      if (!active) return
      const list = m.electrochemPacks
      if (!list?.length) throw new Error('Thiếu gói bài')
      setPacks(list)
      return contentRepository.getElectrochemPack('chem', selectedId || list[0].id)
    }).then(data => { if (active) setPack(data) }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [attempt, selectedId])
  return <section className="ec">
    <h1>Kỹ Sư Pin Điện &amp; Điện Phân</h1>
    {packs.length > 1 && <div className="ec-packs" role="group" aria-label="Gói bài điện hóa">
      {packs.map(entry => <button type="button" key={entry.id}
        aria-pressed={entry.id === (selectedId || packs[0].id)} onClick={() => {
          if (entry.id === (selectedId || packs[0].id)) return
          setSelectedId(entry.id)
          setPack(undefined)
        }}>{entry.title}</button>)}
    </div>}
    {failed ? <div role="alert">Không thể tải bài điện hóa.{' '}
      <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
    </div> : pack ? <Lab key={pack.id} pack={pack}/> : 'Đang tải…'}
  </section>
}

function Lab({ pack }: { pack: ElectrochemPack }) {
  const [item, select] = useState(pack.cases[0])
  const [best, setBest] = useState<Record<string, number>>({})
  const [warning, warn] = useState('')
  useEffect(() => {
    progressStore.getSnapshot('chem').then(s => setBest(s.electrochemBest))
      .catch(() => warn('Không thể đọc kỷ lục.'))
  }, [])
  const key = (c: Item) => JSON.stringify([pack.id, c.id])
  async function save(score: number) {
    try {
      await progressStore.recordGameBest('chem', 'electrochem', pack.id, item.id, score)
      setBest(old => ({ ...old, [key(item)]: Math.max(old[key(item)] ?? 0, score) }))
      await progressStore.touchStudyDay('chem')
    } catch { warn('Không thể lưu đầy đủ tiến độ.') }
  }
  const done = pack.cases.filter(c => best[key(c)] != null).length
  return <>
    <span className="inline-block w-fit max-w-full rounded-full border border-(--border-strong) bg-(--soft) px-3 py-1 text-sm font-semibold text-(--text-primary)">
      Đã hoàn thành <span className="font-lab-mono">{done}/{pack.cases.length}</span> bài
    </span>
    <details>
      <summary>Bảng thế điện cực chuẩn E° · CTGDPT 2018</summary>
      <table><thead><tr><th>Cặp oxi hóa – khử</th><th>E° (V)</th></tr></thead>
        <tbody>{pack.standardPotentials.map(p => <tr key={p.couple}><td>{p.couple}</td>
          <td>{p.e0 > 0 && '+'}{volts(p.e0)}</td></tr>)}</tbody>
      </table>
    </details>
    <div className="ec-tabs">{(['galvani','electrolysis'] as const).map(mode =>
      <button key={mode} aria-pressed={mode === item.mode} onClick={() => {
        const first = pack.cases.find(c => c.mode === mode)
        if (first && mode !== item.mode) select(first)
      }}>{mode === 'galvani' ? 'Pin Galvani' : 'Bình Điện Phân'}</button>)}</div>
    <div className="ec-cases">{pack.cases.filter(c => c.mode === item.mode).map(c =>
      <button key={c.id} aria-pressed={c === item} onClick={() => select(c)}>{c.title}
        <small>{best[key(c)] == null ? 'Chưa thử' : 'Kỷ lục · ' + best[key(c)] + ' điểm'}</small>
      </button>)}</div>
    {warning && <p role="alert">{warning}</p>}
    {pack.cases.map(c => <Experiment key={c.id} active={item === c} item={c} save={save}/>)}
  </>
}

function Experiment({ active, item, save }: { active: boolean; item: Item; save: (score: number) => void }) {
  const [answer, set] = useState(blank)
  const [mistakes, count] = useState(0)
  const [issues, report] = useState<string[]>([])
  const [solved, solve] = useState(false)
  if (!active) return null

  function change(patch: Partial<Answer>) {
    set({ ...answer, ...patch })
    report([])
  }
  function check() {
    const wrong = errors(item, answer)
    playSound(wrong.length ? 'wrong' : 'circuit')
    if (wrong.length) {
      count(mistakes + 1)
      report(wrong)
    } else {
      solve(true)
      save(points(mistakes))
    }
  }
  function pick(field: 'anode'|'cathode'|'electrons'|'ions', label: string, options: string[][]) {
    return <label>{label}<select value={answer[field]} onChange={e => change({ [field]: e.target.value })}>
      <option value="">Chọn…</option>
      {options.map(([id,name]) => <option key={id} value={id}>{name}</option>)}
    </select></label>
  }
  const pairs = item.mode === 'galvani' ? item.couples.map(p => [p.id,p.couple]) : []
  return <article>
    <div><h2>{item.title}</h2><p>{item.prompt}</p>
      <CellDiagram item={item} answer={answer} solved={solved}/>
    </div>
    <div>
      <fieldset disabled={solved}>
        {item.mode === 'galvani' ? <>
          {pick('anode','Anode (−)', pairs)}
          {pick('cathode','Cathode (+)', pairs)}
          {pick('electrons','Chiều electron', [['anode_to_cathode','Anode → Cathode'],['cathode_to_anode','Cathode → Anode']])}
          {pick('ions','Cation ' + item.saltBridge.cation, [['to_anode','Về anode'],['to_cathode','Về cathode']])}
          <label>E°pin (V) · Sai số ±0,01 V<input inputMode="decimal" value={answer.voltage}
            onChange={e => change({ voltage: e.target.value })}/></label>
        </> : <>
          {(['anodeOrder','cathodeOrder'] as const).map(side => {
            const order = answer[side]
            const anode = side === 'anodeOrder'
            return <div key={side}><strong>{anode ? 'Anode (+)' : 'Cathode (−)'}</strong> · Nhấn theo thứ tự, nhấn lại để bỏ
              <div className="ec-row">{(anode ? item.anodeCandidates : item.cathodeCandidates).map(x => {
                const rank = order.indexOf(x)
                return <button key={x} aria-pressed={rank >= 0} onClick={() =>
                  change({ [side]: rank < 0 ? [...order,x] : order.filter(y => y !== x) })}>
                  {rank >= 0 && (rank+1) + '. '}{x.includes('anode tan') ? x.replace(/^\\ce\{(.+)\}$/, '$1') : renderChemInline(x)}
                </button>
              })}</div>
            </div>
          })}
          <strong>{item.productQuestion.prompt}</strong>
          {item.productQuestion.options.map((o,i) => <button key={o} aria-pressed={answer.product === i}
            onClick={() => change({ product: i })}>{o}</button>)}
        </>}
      </fieldset>
      <div aria-live="polite">
        {!!issues.length && <p className="ec-error">{item.mode === 'galvani' ? 'Ngắn mạch!' : 'Sai thứ tự phóng điện!'} Kiểm tra lại {issues.join(', ')}.</p>}
        {solved && <p className="ec-ok">{points(mistakes) === 100 && <CelebrationBurst/>}<strong>Chính xác · {points(mistakes)} điểm</strong><br/>{item.explanation}</p>}
      </div>
      <button className="ec-check" onClick={() => {
        if (!solved) return check()
        solve(false)
        count(0)
        change(blank)
      }}>{solved ? 'Làm lại' : 'Kiểm tra · ' + points(mistakes) + ' điểm'}</button>
    </div>
  </article>
}
