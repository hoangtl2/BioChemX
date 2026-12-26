import { CelebrationBurst } from '../../../components/CelebrationBurst'
import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, Timer, Trophy, Zap } from 'lucide-react'
import { ChemText } from '../../../components/ChemText'
import type { MemoryDeck, MemoryPack, MemoryPair } from '../../../domain/schemas'
import { contentRepository, playSound, progressStore } from '../../../services'
import type { SubjectConfig } from '../../../subjects/types'
import './memory.css'

function shuffle<T>(items: T[]) {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function deal(deck: MemoryDeck, count: number) {
  return shuffle(shuffle(deck.pairs).slice(0, count).flatMap(pair =>
    [pair.left, pair.right].map((face: MemoryPair['right']) => ({ pair, face }))))
}

export function scoreRound(found: number, total: number, moves: number, seconds: number, limit: number) {
  if (!found) return 0
  return Math.round(100 * found / total * (0.6 * found / moves + 0.4 * seconds / limit))
}

type Selection = { pack: MemoryPack; deck: MemoryDeck }

export default function MemoryGame({ subject }: { subject: SubjectConfig }) {
  const [packs, setPacks] = useState<MemoryPack[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  const [best, setBest] = useState<Record<string, number>>({})
  const [count, setCount] = useState<6 | 8>(6)
  const [filterId, setFilterId] = useState<string>()
  const [selection, select] = useState<Selection>()
  useEffect(() => {
    setFailed(false)
    let active = true
    contentRepository.getManifest(subject.id)
      .then(m => Promise.all((m.memoryPacks ?? []).map(p => contentRepository.getMemoryPack(subject.id, p.id))))
      .then(data => { if (active) setPacks(data) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [subject.id, attempt])
  useEffect(() => {
    let active = true
    if (!selection) progressStore.getSnapshot(subject.id).then(s => { if (active) setBest(s.memoryBest) })
    return () => { active = false }
  }, [subject.id, selection])

  const allDecks = packs?.flatMap(pack => pack.decks.map(deck => ({
    pack, deck, key: JSON.stringify([pack.id, deck.id]),
  }))) ?? []
  const done = allDecks.filter(({ key }) => best[key] != null).length
  const visibleDecks = filterId ? allDecks.filter(({ pack }) => pack.id === filterId) : allDecks
  return <section className="memory">
    <h1>Phản Xạ Chớp Nhoáng</h1>
    {selection ? <Round {...selection} count={count} back={() => select(undefined)}/> :
      failed ? <div role="alert">Không thể tải bộ thẻ.{' '}
        <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
      </div> :
      !packs ? 'Đang tải…' : !packs.length ? 'Chưa có bộ thẻ.' : <>
        <p>Chọn kích thước rồi chọn bộ thẻ để bắt đầu. Lật hai thẻ có nội dung tương ứng để ghép cặp.</p>
        <div className="memory-options">
          {([6, 8] as const).map(n => <button key={n} aria-pressed={count === n} onClick={() => setCount(n)}>
            4 × {n / 2} · {n === 6 ? 60 : 90} giây
          </button>)}
        </div>
        <div className="memory-pack-row">
          {packs.length > 1 && <div className="memory-filters" role="group" aria-label="Lọc theo gói thẻ">
            <button type="button" aria-pressed={!filterId} onClick={() => setFilterId(undefined)}>Tất cả</button>
            {packs.map(pack => <button type="button" key={pack.id} aria-pressed={filterId === pack.id}
              onClick={() => setFilterId(pack.id)}>{pack.title}</button>)}
          </div>}
          <span className="inline-block w-fit max-w-full rounded-full border border-(--border-strong) bg-(--soft) px-3 py-1 text-sm font-semibold text-(--text-primary)">
            Đã hoàn thành <span className="font-lab-mono">{done}/{allDecks.length}</span> bộ
          </span>
        </div>
        <div className="memory-decks">
          {visibleDecks.map(({ pack, deck, key }) =>
            <button key={key} disabled={deck.pairs.length < count} onClick={() => select({ pack, deck })}>
              <small>{deck.topic}</small>
              <strong>{deck.title}</strong>
              <span><Trophy size={18}/> Kỷ lục {best[key] === undefined ? '—' : best[key] + '/100'}</span>
              {deck.pairs.length < count && <small>Chỉ chơi được 4 × 3</small>}
            </button>
          )}
        </div>
      </>}
  </section>
}

function Round({ pack, deck, count, back }: Selection & { count: number; back: () => void }) {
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

  const limit = count === 6 ? 60 : 90
  const [cards] = useState(() => deal(deck, count))
  const [deadline] = useState(() => Date.now() + limit * 1000)
  const [seconds, setSeconds] = useState(limit)
  const [open, setOpen] = useState<number[]>([])
  const [matched, setMatched] = useState<MemoryPair[]>([])
  const [moves, setMoves] = useState(0)
  const [combo, setCombo] = useState(0)
  const [toast, setToast] = useState<MemoryPair>()
  const [saveFailed, setSaveFailed] = useState(false)
  const saved = useRef(false)
  const won = matched.length === count
  const done = won || seconds === 0
  const score = scoreRound(matched.length, count, moves, seconds, limit)

  useEffect(() => {
    if (done) return
    const timer = setInterval(() => setSeconds(Math.max(0, Math.ceil((deadline - Date.now()) / 1000))), 200)
    return () => clearInterval(timer)
  }, [deadline, done])
  useEffect(() => {
    if (open.length !== 2) return
    const timer = setTimeout(() => setOpen([]), 900)
    return () => clearTimeout(timer)
  }, [open])
  useEffect(() => {
    if (!toast) return
    const timer = setTimeout(() => setToast(undefined), 3500)
    return () => clearTimeout(timer)
  }, [toast])
  useEffect(() => {
    if (!done || saved.current) return
    saved.current = true
    Promise.all([
      progressStore.recordGameBest(pack.subject, 'memory', pack.id, deck.id, score),
      progressStore.touchStudyDay(pack.subject),
    ]).catch(() => setSaveFailed(true))
  }, [done, pack, deck, score])

  function flip(index: number) {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    setSeconds(remaining)
    if (!remaining) return
    playSound('flip')
    if (!open.length) return setOpen([index])
    setMoves(m => m + 1)
    const { pair } = cards[index]
    if (pair === cards[open[0]].pair) {
      playSound(matched.length + 1 === count ? 'victory' : combo ? 'combo' : 'correct')
      setMatched([...matched, pair])
      setCombo(c => c + 1)
      setToast(pair)
      setOpen([])
    } else {
      playSound('wrong')
      setCombo(0)
      setOpen([...open, index])
    }
  }

  return <>
    <div className="memory-options">
      <button onClick={back}><ArrowLeft size={18}/> Chọn bộ thẻ</button>
      <strong>{deck.title}</strong>
    </div>
    <div className="memory-stats">
      <span className={seconds <= 15 ? 'memory-warning' : undefined}><Timer size={18}/>{seconds} giây</span>
      <span>{moves} lượt</span>
      {combo >= 2 ? <span key={combo} className="memory-combo">Combo ×{combo}</span> : <span>Chuỗi {combo}</span>}
      <span>{matched.length}/{count} cặp</span>
    </div>
    {!done && <div aria-hidden="true" className={seconds <= 15 ? 'memory-clock memory-warning' : 'memory-clock'}>
      <div style={{ transform: `scaleX(${seconds / limit})` }}/>
    </div>}
    {done ? <div className="memory-result burst-host" role="status">
      {won && score === 100 && <CelebrationBurst/>}
      <Trophy/><h2>{won ? 'Đã ghép đủ cặp!' : 'Hết giờ!'}</h2>
      <strong>{score}/100 điểm</strong>
      {saveFailed && <p>Không thể lưu đầy đủ tiến độ.</p>}
      <button onClick={back}>Chơi tiếp</button>
    </div> : <div className="memory-grid">
      {cards.map(({ pair, face }, i) => {
        const found = matched.includes(pair)
        const shown = found || open.includes(i)
        return <button key={i} className="memory-card" aria-pressed={shown}
          aria-label={shown ? undefined : 'Thẻ ' + (i + 1)}
          disabled={shown || open.length === 2} onClick={() => flip(i)}>
          <div className="memory-turn">
            <div className="memory-back" aria-hidden="true"><Zap/></div>
            <div className={found ? 'memory-face found' : 'memory-face'} aria-hidden={!shown}>
              {found && <Check size={15}/>}
              {face.colorHex && <i style={{ backgroundColor: face.colorHex }}/>}
              <ChemText text={face.text}/>
              {face.subtext && <small>{face.subtext}</small>}
            </div>
          </div>
        </button>
      })}
    </div>}
    <div className="memory-fact" role="status">{toast && <ChemText text={toast.fact}/>}</div>
  </>
}
