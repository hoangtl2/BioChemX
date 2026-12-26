import { CelebrationBurst } from '../../../components/CelebrationBurst'
import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, FlaskConical, Heart, Timer, Trophy } from 'lucide-react'
import { ChemText, renderChemInline } from '../../../components/ChemText'
import type { DominoCard, DominoChain, DominoPack, PackEntry } from '../../../domain/schemas'
import { contentRepository, playSound, progressStore } from '../../../services'
import type { SubjectConfig, SubjectId } from '../../../subjects/types'
import './domino.css'

export default function DominoGame({ subject }: { subject: SubjectConfig }) {
  const [packs, setPacks] = useState<PackEntry[]>()
  const [selection, select] = useState('')
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  useEffect(() => {
    fail(false)
    let active = true
    contentRepository.getManifest(subject.id).then(m => { if (active) setPacks(m.dominoPacks ?? []) })
      .catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [subject.id, attempt])
  const id = selection || packs?.[0]?.id
  return <section className="dm">
    <h1>Domino Chuỗi Phản Ứng</h1>
    {failed ? <div role="alert">Không thể tải danh sách gói.{' '}
      <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
    </div> : !packs ? 'Đang tải…' : !id ? 'Chưa có gói phản ứng.' :
      <Shelf key={id} subject={subject.id} id={id}>
        <select aria-label="Gói phản ứng" value={id} onChange={e => select(e.target.value)}>
          {packs.map(p => <option key={p.id} value={p.id}>{p.title}{p.itemCount != null && ` (${p.itemCount} chuỗi)`}</option>)}
        </select>
      </Shelf>}
  </section>
}

function Shelf({ subject, id, children }: { subject: SubjectId; id: string; children: React.ReactNode }) {
  const [pack, setPack] = useState<DominoPack>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  const [best, setBest] = useState<Record<string, number>>({})
  const [speed, toggle] = useState(false)
  const [chain, open] = useState<DominoChain>()
  useEffect(() => {
    fail(false)
    let active = true
    contentRepository.getDominoPack(subject, id).then(data => { if (active) setPack(data) }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [subject, id, attempt])
  useEffect(() => {
    let active = true
    if (!chain) progressStore.getSnapshot(subject).then(s => { if (active) setBest(s.dominoBest) })
    return () => { active = false }
  }, [subject, chain])
  if (chain) return <Run chain={chain} speed={speed} back={() => open(undefined)} save={async score => {
    await progressStore.recordGameBest(subject, 'domino', id, chain.id, score)
    await progressStore.touchStudyDay(subject)
  }}/>
  const done = pack?.chains.filter(item => best[JSON.stringify([pack.id, item.id])] != null).length
  return <>
    <div className="dm-row">{children}
      {pack && <span className="inline-block w-fit max-w-full rounded-full border border-(--border-strong) bg-(--soft) px-3 py-1 text-sm font-semibold text-(--text-primary)">
        Đã vượt <span className="font-lab-mono">{done}/{pack.chains.length}</span> chuỗi
      </span>}
      <button aria-pressed={!speed} onClick={() => toggle(false)}><Heart/>Vượt ngục (3 tim)</button>
      <button aria-pressed={speed} onClick={() => toggle(true)}><Timer/>Speedrun bấm giờ</button>
    </div>
    <p>Chọn chuỗi để bắt đầu. Sai một lần lùi một mắt xích và mất 15 điểm.
      {speed ? ' Không giới hạn lượt thử. Mỗi giây mất thêm 1 điểm.' : ' Hết tim thì dừng lượt.'}</p>
    {failed ? <div role="alert">Không thể tải gói phản ứng.{' '}
      <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
    </div> : !pack ? 'Đang tải…' :
      pack.chains.map((c, i) => {
        const record = best[JSON.stringify([id, c.id])]
        return <button className="dm-chain" key={c.id} onClick={() => open(c)}>
          <span className="font-lab-mono">{String(i + 1).padStart(2, '0')}</span>
          <span><strong>{c.title}</strong><br/>{c.steps.length} mắt xích</span>
          <small>{record == null ? 'Chưa thử' : 'Kỷ lục · '+record+' điểm'}</small><ArrowRight/>
        </button>
      })}
  </>
}

function tray(chain: DominoChain, index: number) {
  const step = chain.steps[index]
  const cards = chain.cards.filter(c => c.isTrap ? (step.trapIds?.includes(c.id) ?? true) : c.id === step.correctCardId)
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i+1))
    ;[cards[i], cards[j]] = [cards[j], cards[i]]
  }
  return cards
}

function Run({ chain, speed, back, save }: {
  chain: DominoChain; speed: boolean; back: () => void; save: (score: number) => Promise<void>
}) {
  const [start] = useState(Date.now)
  const [seconds, tick] = useState(0)
  const [index, move] = useState(0)
  const [errors, count] = useState(0)
  const [feedback, explain] = useState('')
  const [wrong, mark] = useState(false)
  const [cards, deal] = useState(() => tray(chain, 0))
  const [saveFailed, fail] = useState(false)
  const step = chain.steps[index]
  const lost = !speed && errors >= 3
  const playing = !!step && !lost
  const points = (time: number) => Math.max(0, 100 - errors * 15 - (speed ? time : 0))
  useEffect(() => {
    if (!playing || !speed) return
    const timer = setInterval(() => tick(Math.floor((Date.now()-start)/1000)), 250)
    return () => clearInterval(timer)
  }, [playing, speed, start])

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || event.isComposing ||
          event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
      if (document.activeElement?.closest('input, select, textarea, dialog, [role="dialog"]') ||
          document.querySelector('dialog[open], [role="dialog"]')) return
      if (event.key === 'Escape') back()
      else if (playing && /^[1-9]$/.test(event.key)) {
        const card = cards[Number(event.key) - 1]
        if (card) choose(card)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const score = points(seconds)
  const medal = score >= 90 ? 'Vàng' : score >= 70 ? 'Bạc' : 'Đồng'

  function choose(card: DominoCard) {
    const miss = card.id !== step.correctCardId
    const next = miss ? Math.max(0, index-1) : index+1
    playSound(miss ? 'boom' : next === chain.steps.length ? 'victory' : 'correct')
    mark(miss)
    explain(miss ? card.trapSideProduct ?? step.explanation : step.explanation)
    if (miss) count(errors+1)
    move(next)
    if (next < chain.steps.length) deal(tray(chain, next))
    else {
      const elapsed = Math.floor((Date.now()-start)/1000)
      tick(elapsed)
      save(points(elapsed)).catch(() => fail(true))
    }
  }

  return <>
    <div className="dm-row">
      <button onClick={back}><ArrowLeft/>Chọn chuỗi</button>
      <h2>{chain.title}</h2>
      <strong className="dm-meter">{speed ? <><Timer/>{seconds} giây</> : <><Heart/>{3-errors} tim</>}</strong>
    </div>
    <div className="dm-line">
      <ChemText text={chain.startSpecies}/>
      {chain.steps.map((s,i) => <div key={i} aria-current={i === index ? 'step' : undefined}>
        <div className="dm-link" data-linked={i < index}>{i < index ? <ChemText text={chain.cards.find(c => c.id === s.correctCardId)!.formula}/> : '?'}
          <ArrowRight/></div>
        <ChemText text={s.toSpecies}/>
      </div>)}
    </div>
    <div role="status">
      {feedback && <div className={wrong ? 'dm-note dm-error' : 'dm-note'}>
        <FlaskConical key={errors}/>
        <div><strong>{wrong ? 'Nổ bình!' : 'Chính xác!'}</strong><ChemText text={feedback}/></div>
      </div>}
    </div>
    {playing ? <>
      <h2>Mắt xích {index+1}/{chain.steps.length} · {renderChemInline(step.fromSpecies)} → {renderChemInline(step.toSpecies)}</h2>
      <div className="dm-tray">{cards.map((c, idx) => <button key={c.id} data-card={c.id} onClick={() => choose(c)}>
        <strong>{renderChemInline(c.formula)}</strong>{c.label}
        {idx < 9 && <small className="dm-key">Phím {idx + 1}</small>}
      </button>)}</div>
    </> : <div className="dm-result burst-host">
      {lost ? <h2>Đã hết tim</h2> : <>
        {score === 100 && <CelebrationBurst/>}
        {speed ? <span className="dm-medal"><Trophy aria-hidden="true"/>Huy chương {medal}</span> : <Trophy/>}
        <h2>Hoàn thành chuỗi!</h2>
        <p>{score} điểm · {seconds} giây · {errors} lần sai</p></>}
      {saveFailed && <p role="alert">Không thể lưu tiến độ.</p>}
      <button onClick={back}>Về danh sách chuỗi</button>
    </div>}
  </>
}
