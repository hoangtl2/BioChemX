import { CelebrationBurst } from '../../../components/CelebrationBurst'
import { useEffect, useState } from 'react'
import { ArrowLeft, FilePenLine } from 'lucide-react'
import { ChemText, renderChemInline } from '../../../components/ChemText'
import { ImageLightbox } from '../../../components/ImageLightbox'
import type { ImpostorCase, ImpostorPack, PackEntry } from '../../../domain/schemas'
import { calculateImpostorScore, IMPOSTOR_RULES as rules } from '../../../domain/scoring/impostorScoring'
import { contentRepository, playSound, progressStore } from '../../../services'
import type { SubjectConfig, SubjectId } from '../../../subjects/types'
import './impostor.css'

const traps = (item: ImpostorCase) => item.steps.filter(step => step.isImpostor)

export default function ImpostorGame({ subject: { id } }: { subject: SubjectConfig }) {
  const [entries, setEntries] = useState<PackEntry[]>()
  const [selection, select] = useState('')
  const [pack, setPack] = useState<ImpostorPack>()
  const [best, setBest] = useState<Record<string, number>>({})
  const [untimed, setUntimed] = useState(false)
  const [run, start] = useState<{ index: number; attempt: number }>()
  const [error, setError] = useState('')
  const [manifestAttempt, retryManifest] = useState(0)
  const [packAttempt, retryPack] = useState(0)
  const retry = entries ? retryPack : retryManifest
  const packId = selection || entries?.[0]?.id

  useEffect(() => {
    let active = true
    setError('')
    contentRepository.getManifest(id).then(m => { if (active) setEntries(m.impostorPacks) })
      .catch(() => { if (active) setError('Không thể tải danh sách hồ sơ.') })
    return () => { active = false }
  }, [id, manifestAttempt])

  useEffect(() => {
    if (!packId) return
    let active = true
    setError('')
    contentRepository.getImpostorPack(id, packId).then(data => {
      if (active) setPack(data)
    }).catch(() => { if (active) setError('Không thể tải bộ hồ sơ.') })
    return () => { active = false }
  }, [id, packId, packAttempt])

  useEffect(() => {
    if (run) return
    let active = true
    progressStore.getSnapshot(id).then(s => { if (active) setBest(s.impostorBest) })
    return () => { active = false }
  }, [id, run])

  if (pack && run) return <Exam key={run.attempt} subject={id} packId={pack.id}
    item={pack.cases[run.index]} untimed={untimed} back={() => start(undefined)}
    retry={() => start({ ...run, attempt: run.attempt + 1 })}
    next={() => start({ index: (run.index + 1) % pack.cases.length, attempt: run.attempt + 1 })}/>

  const done = pack?.cases.filter(item => best[JSON.stringify([pack.id, item.id])] != null).length
  return <section className="examiner">
    <div className="panel">
      <div className="eyebrow"><FilePenLine/>Bắt Lỗi Lời Giải</div>
      <h1>Tìm Kẻ Mạo Danh</h1>
      <div className="mark-bar">
        {packId && <select aria-label="Bộ hồ sơ" value={packId} onChange={e => {
          setPack(undefined)
          setError('')
          select(e.target.value)
        }}>
          {entries?.map(entry => <option key={entry.id} value={entry.id}>{entry.title}{entry.itemCount != null && ` (${entry.itemCount} hồ sơ)`}</option>)}
        </select>}
        {pack && <span className="inline-block w-fit max-w-full rounded-full border border-(--border-strong) bg-(--soft) px-3 py-1 text-sm font-semibold text-(--text-primary)">
          Đã xử lí <span className="font-lab-mono">{done}/{pack.cases.length}</span> hồ sơ
        </span>}
        <label><input type="checkbox" role="switch" checked={untimed}
          onChange={e => setUntimed(e.target.checked)}/>Chế độ ôn thong thả (tắt đồng hồ)</label>
      </div>
    </div>
    {error ? <div role="alert">{error}{' '}
      <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
    </div> : entries?.length === 0 || pack?.cases.length === 0 ?
      <p>Chưa có hồ sơ.</p> : !pack ? <p role="status">Đang tải hồ sơ…</p> :
      <div className="case-grid">{pack.cases.map((item, index) =>
        <button className="panel" key={item.id} onClick={() => start({ index, attempt: 0 })}>
          <span className="topic">{item.topic}</span>
          <strong>{renderChemInline(item.title)}</strong>
          <span>{traps(item).length} lỗi ẩn{!untimed && ' · ' + item.timeLimitSec + ' giây'}</span>
          <small>Kỷ lục · {best[JSON.stringify([pack.id, item.id])] ?? '–'} / 100</small>
        </button>)}</div>}
  </section>
}

interface ExamProps {
  subject: SubjectId
  packId: string
  item: ImpostorCase
  untimed: boolean
  back: () => void
  retry: () => void
  next: () => void
}

function Exam({ subject, packId, item, untimed, back, retry, next }: ExamProps) {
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

  const [started] = useState(Date.now)
  const [elapsed, setElapsed] = useState(0)
  const [strikes, setStrikes] = useState(0)
  const [checked, setChecked] = useState<string[]>([])
  const [opened, open] = useState('')
  const [notice, setNotice] = useState('')
  const errors = traps(item)
  const caught = errors.filter(step => checked.includes(step.id)).length
  const budget = item.timeLimitSec - strikes * rules.wrongStepPenaltySec
  const remaining = untimed ? item.timeLimitSec : Math.max(0, budget - elapsed)
  const outcome = caught === errors.length ? 'Giám khảo xuất sắc!' :
    strikes >= rules.maxStrikes ? 'Hết lượt rà lỗi' : remaining === 0 ? 'Hết giờ' : ''
  const score = calculateImpostorScore({ caughtCount: caught, totalImpostors: errors.length,
    remainingSec: remaining, timeLimitSec: item.timeLimitSec, strikes, untimed })

  useEffect(() => {
    if (untimed || outcome) return
    const timer = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 250)
    return () => clearInterval(timer)
  }, [started, untimed, outcome])

  useEffect(() => {
    if (!outcome) return
    void progressStore.recordImpostorBest(subject, packId, item.id, score)
    void progressStore.touchStudyDay(subject)
  }, [outcome, subject, packId, item.id, score])

  useEffect(() => {
    if (!notice) return
    const timeout = setTimeout(() => setNotice(''), 3000)
    return () => clearTimeout(timeout)
  }, [notice, strikes])

  function inTime() {
    if (untimed) return true
    const seconds = Math.floor((Date.now() - started) / 1000)
    setElapsed(seconds)
    return seconds < budget
  }

  function penalize(message: string) {
    playSound('wrong')
    setStrikes(n => n + 1)
    setNotice(message + (untimed ? ' +1 lượt nhầm' : ' +1 lượt nhầm · −5 giây'))
  }

  if (outcome) return <section className="examiner">
    <div className="panel mark-bar burst-host">
      {caught === errors.length && score === 100 && <CelebrationBurst/>}
      <div><span>{renderChemInline(item.title)}</span><h1>{outcome}</h1></div>
      <strong className="font-lab-mono">{score} / 100</strong>
    </div>
    <div className="panel">
      <h2>Đối chiếu: Bẫy cài sẵn vs Cách làm chuẩn</h2>
      {errors.map(step => <article key={step.id}>
        <div className="comparison">
          <div><b className="red-ink">{step.label} · Lỗi bẫy</b><ChemText text={step.text}/></div>
          <div><b className="green-ink">Sửa chuẩn</b><ChemText text={step.correctStatement!}/></div>
        </div>
        <ChemText text={step.errorReason!}/>
      </article>)}
      <aside><h2>Bài học ghi nhớ</h2><ChemText text={item.takeaway}/></aside>
      <div className="mark-bar">
        <button className="primary" onClick={next}>Hồ sơ tiếp theo</button>
        <button onClick={retry}>Chấm lại hồ sơ này</button>
        <button onClick={back}>Danh sách hồ sơ</button>
      </div>
    </div>
  </section>

  return <section className="examiner">
    <div className="panel mark-bar">
      <button aria-label="Danh sách hồ sơ" onClick={back}><ArrowLeft/></button>
      <div><span className="topic">{item.topic}</span><h1>{renderChemInline(item.title)}</h1></div>
      <span>Lỗi đã bắt <b>{caught} / {errors.length}</b></span>
      <span>Lượt nhầm <b>{strikes} / {rules.maxStrikes}</b></span>
      {untimed ? <span className="topic">Ôn thong thả</span> :
        <strong role="timer" className={'font-lab-mono ' + (remaining <= 15 ? 'red-ink exam-urgent' : '')}>{remaining} giây</strong>}
    </div>
    <div className="panel">
      <h2>Đề bài</h2>
      <ChemText text={item.problemPrompt}/>
      {item.images?.map((src, i) => <ImageLightbox key={src} src={src.startsWith('./') || src.startsWith('http') ? src : `./data/${subject}/${src}`} alt={item.title + ' · Hình ' + (i + 1)}/>)}
    </div>
    <div className="panel paper">
      <h2>Chọn bước sai và sửa lại lời giải</h2>
      {item.steps.map(step => {
        const done = checked.includes(step.id)
        const editing = opened === step.id && !done
        return <article key={step.id}>
          <button className="step-line" disabled={done} aria-expanded={editing} onClick={() => {
            if (!inTime()) return
            setNotice('')
            if (step.isImpostor) {
              if (!editing) playSound('stamp')
              open(step.id)
            } else {
              setChecked([...checked, step.id])
              penalize('Bước này hoàn toàn chính xác!')
            }
          }}>
            <b>{step.label}</b><ChemText text={step.text}/>
          </button>
          {done && (step.isImpostor ? <aside>
            <b className="green-ink">Đã sửa chuẩn</b>
            <ChemText text={step.correctStatement!}/><ChemText text={step.errorReason!}/>
          </aside> : <small className="green-ink">Đã kiểm tra · Bước đúng</small>)}
          {editing && <div className="fixes">
            <span className="exam-stamp">Bắt trúng lỗi!</span>
            <b>Chọn cách sửa</b>
            {step.fixOptions?.map((option, index) => <button key={index} onClick={() => {
              if (!inTime()) return
              if (index !== step.correctFixIndex) return penalize('Chưa đúng, thử lại nhé!')
              playSound('victory')
              setChecked([...checked, step.id])
              setNotice('')
              open('')
            }}><ChemText text={option}/></button>)}
          </div>}
        </article>
      })}
      <div role="status">{notice}</div>
    </div>
  </section>
}
