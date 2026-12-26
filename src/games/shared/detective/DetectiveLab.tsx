import { CelebrationBurst } from '../../../components/CelebrationBurst'
import { useEffect, useState, type ReactNode } from 'react'
import { Activity, ArrowLeft, ArrowRight, ChartNoAxesColumn, Check, FlaskRound, Lightbulb, Microscope, TestTubes } from 'lucide-react'
import { ChemText, renderChemInline } from '../../../components/ChemText'
import { ScienceDialog } from '../../../components/ScienceDialog'
import type { DetectivePack, PackEntry } from '../../../domain/schemas'
import { calculateDetectiveRank, deductDetectivePoints, DETECTIVE_COSTS as costs } from '../../../domain/scoring/detectiveScoring'
import { contentRepository, playSound, progressStore } from '../../../services'
import type { SubjectConfig } from '../../../subjects/types'
import { Infrared, MassSpectrum, Tube } from './Instruments'
import './detective.css'

export default function DetectiveLab({ subject }: { subject: SubjectConfig }) {
  const [entries, setEntries] = useState<PackEntry[]>()
  const [selection, select] = useState('')
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    fail(false)
    let active = true
    contentRepository.getManifest(subject.id).then(m => { if (active) setEntries(m.detectivePacks) })
      .catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [subject.id, attempt])
  const id = selection || entries?.[0]?.id
  return <div className="dl">
    {failed ? <div role="alert">Không thể tải danh sách bộ lọ.{' '}
      <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
    </div> :
      !entries ? 'Đang tải…' : !id ? 'Chưa có bộ lọ.' :
      <Shelf key={id} subject={subject} id={id}>
        <h1>Thám Tử Phòng Lab</h1>
        <select aria-label="Bộ lọ bí mật" value={id} onChange={e => select(e.target.value)}>
          {entries.map(entry => <option key={entry.id} value={entry.id}>{entry.title}{entry.itemCount != null && ` (${entry.itemCount} mẫu)`}</option>)}
        </select>
      </Shelf>}
  </div>
}

function Shelf({subject, id, children}: {subject: SubjectConfig; id: string; children: ReactNode}) {
  const [pack, setPack] = useState<DetectivePack>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  const [best, setBest] = useState<Record<string, number>>({})
  const [index, open] = useState<number>()
  useEffect(() => {
    fail(false)
    let active = true
    contentRepository.getDetectivePack(subject.id, id).then(data => { if (active) setPack(data) }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [subject.id, id, attempt])
  useEffect(() => {
    let current = true
    if (index === undefined) progressStore.getSnapshot(subject.id).then(s => {
      if (current) setBest(s.detectiveBest)
    })
    return () => { current = false }
  }, [subject.id,index])
  if (pack && index !== undefined) return <Investigation key={index} pack={pack} index={index}
    back={() => open(undefined)} next={() => open((index+1)%pack.cases.length)}/>
  const done = pack?.cases.filter(item => best[JSON.stringify([pack.id, item.id])] != null).length
  return <section className="dl-stack">
    {children}
    {pack && <span className="inline-block w-fit max-w-full rounded-full border border-(--border-strong) bg-(--soft) px-3 py-1 text-sm font-semibold text-(--text-primary)">
      Đã giải <span className="font-lab-mono">{done}/{pack.cases.length}</span> mẫu
    </span>}
    {failed ? <div role="alert">Không thể tải bộ lọ.{' '}
      <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
    </div> : !pack ? 'Đang tải bộ lọ…' : <>
      <p>{pack.description}</p>
      <div className="dl-vials">{pack.cases.map((sample,i) => {
        const score = best[JSON.stringify([pack.id,sample.id])]
        return <button key={sample.id} onClick={() => open(i)}>
          <FlaskRound size={54} strokeWidth={1.4} fill="var(--soft)"/>
          <strong>{renderChemInline(sample.codeName)}</strong>
          <span className="dl-tag">{sample.category}</span>
          <small className="font-lab-mono">{score == null ? 'Chưa thử' : 'Kỷ lục · '+score+'đ'}</small>
        </button>
      })}</div>
    </>}
  </section>
}

type Session = {pack: DetectivePack; index: number; back: () => void; next: () => void}
function Investigation({pack,index,back,next}: Session) {
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (document.activeElement?.closest('input, select, textarea, dialog, [role="dialog"]') ||
          document.querySelector('dialog[open], [role="dialog"]')) return
      if (event.key === 'Escape') back()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [back])

  const sample = pack.cases[index]
  const [budget, setBudget] = useState<number>(costs.initialBudget)
  const [purchases, setPurchases] = useState<Record<string, number>>({})
  const bought = Object.keys(purchases)
  const spent = Object.values(purchases).reduce((sum, cost) => sum + cost, 0)
  const [removed, eliminate] = useState<string[]>([])
  const [choosing, choose] = useState(false)
  const [won, win] = useState(false)
  const [saveFailed, fail] = useState(false)
  const tested = pack.reagentCatalog.filter(r => bought.includes('test-'+r.id))
  const finished = won || budget === 0

  function buy(key: string, cost: number, label: ReactNode, name?: string) {
    const used = bought.includes(key)
    return <button key={key} aria-label={name ? name + (used ? " · Đã mở" : budget < cost ? " · Không đủ điểm vốn" : " · " + cost + " điểm") : undefined} disabled={used || budget < cost} onClick={() => {
      playSound('flip')
      setPurchases({...purchases, [key]: cost})
      setBudget(deductDetectivePoints(budget,cost))
    }}>
      {label}
      {used ? <Check aria-label="Đã mở"/> : <b className="font-lab-mono">-{cost}đ</b>}
      {!used && budget < cost && <small>Không đủ điểm vốn</small>}
    </button>
  }

  function guess(id: string) {
    if (id !== sample.correctChoiceId) {
      playSound('wrong')
      eliminate([...removed,id])
      const remaining = deductDetectivePoints(budget,costs.wrongGuess)
      setBudget(remaining)
      if (!remaining) choose(false)
      return
    }
    choose(false)
    playSound('victory')
    win(true)
    Promise.all([
      progressStore.recordDetectiveBest(pack.subject,pack.id,sample.id,budget),
      progressStore.touchStudyDay(pack.subject),
    ]).catch(() => fail(true))
  }

  const balance = <span className="dl-tag font-lab-mono" aria-live="polite"
    data-level={budget < 25 ? 'low' : budget < 50 ? 'mid' : 'high'}>Vốn còn lại · {budget} điểm</span>
  return <div className="dl-stack">
    <div className="dl-bar">
      <button onClick={back}><ArrowLeft/> Kệ lọ</button>
      <h1>Lọ bí mật · {renderChemInline(sample.codeName)}</h1>
      {balance}
      {!finished && <button className="primary" onClick={() => choose(true)}>Chốt danh tính chất</button>}
    </div>
    {finished ? <section className="panel dl-stack burst-host" aria-live="polite">
      {won && budget === 100 && <CelebrationBurst/>}
      <h2>{won ? 'Chính xác!' : 'Đã hết vốn · Cùng xem lời giải'}</h2>
      <strong className="dl-mass font-lab-mono">{budget} điểm · Hạng {calculateDetectiveRank(budget)}</strong>
      <h2>{renderChemInline(sample.name)}</h2>
      <ChemText text={sample.formula}/>
      <span className="dl-tag">{sample.category}</span>
      <p>{bought.length} manh mối (−{spent}đ) · {removed.length} lần đoán sai</p>
      <h3>Con đường suy luận tối ưu</h3>
      <ChemText text={sample.optimalPathNote}/>
      {saveFailed && <p role="alert">Không lưu được tiến độ.</p>}
      {pack.cases.length > 1 && <button className="primary" onClick={next}>Lọ tiếp theo <ArrowRight/></button>}
    </section> : <>
      {choosing && <ScienceDialog title="Chốt danh tính chất" closeLabel="Quay lại phân tích" onClose={() => choose(false)}>
        <div className="dl-stack dl-dialog">
          <h2>Chốt danh tính chất</h2>
          {balance}
          {removed.length ? <p className="dl-error" role="alert">Đã loại {renderChemInline(sample.candidateChoices.find(c => c.id === removed.at(-1))?.label ?? "")}. Trừ {costs.wrongGuess} điểm.</p> :
            <p>Mỗi lần đoán sai mất {costs.wrongGuess} điểm.</p>}
          <div className="dl-grid">{sample.candidateChoices.map(c =>
            <button key={c.id} aria-label={c.label} disabled={removed.includes(c.id)} onClick={() => guess(c.id)}>
              {renderChemInline(c.label)}<ChemText text={c.formula}/>
            </button>)}</div>
        </div>
      </ScienceDialog>}
      <div className="dl-work">
        <section className="panel dl-stack" aria-live="polite">
          <h2><Microscope/> Bàn phân tích</h2>
          {!bought.length && <div className="dl-empty">
            <TestTubes size={76} strokeWidth={1.2}/>
            Chọn phép đo phổ hoặc thuốc thử bên kệ phải để thu thập manh mối đầu tiên
          </div>}
          {bought.includes('ir') && <Infrared {...sample} subject={pack.subject}/>}
          {bought.includes('ms') && <MassSpectrum {...sample.msData}/>}
          {!!tested.length && <article><h3>Giá ống nghiệm</h3>
            {tested.map(r => <div className="dl-tube" key={r.id}>
              <Tube {...sample.reagents[r.id]}/>
              <div><strong>{r.label}</strong><ChemText text={r.formula}/>
                <ChemText text={sample.reagents[r.id].phenomenon}/></div>
            </div>)}
          </article>}
          {bought.includes('hint') && <article className="dl-hint"><h3>Gợi ý đặc trưng</h3><ChemText text={sample.extraHint}/></article>}
        </section>
        <aside className="panel dl-stack">
          <h2><TestTubes/> Kệ mua manh mối</h2>
          {buy('ir',costs.ir,<><Activity/> Phổ IR</>)}
          {buy('ms',costs.ms,<><ChartNoAxesColumn/> Khối lượng mol M (MS)</>)}
          <h3>Thử thuốc thử tự chọn <small className="font-lab-mono">-{costs.reagent}đ / lần</small></h3>
          <div className="dl-grid">{pack.reagentCatalog.map(r => buy('test-'+r.id,costs.reagent,
            <>{r.label}<ChemText text={r.formula}/></>, r.label))}</div>
          {buy('hint',costs.extraHint,<><Lightbulb/> Gợi ý đặc trưng</>)}
        </aside>
      </div>
    </>}
  </div>
}
