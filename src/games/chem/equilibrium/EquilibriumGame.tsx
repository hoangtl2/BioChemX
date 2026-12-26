import { CelebrationBurst } from '../../../components/CelebrationBurst'
import { useEffect, useRef, useState } from 'react'
import { Heart } from 'lucide-react'
import { renderChemInline } from '../../../components/ChemText'
import type { PackEntry, EquilibriumPack, EquilibriumSystem, Perturbation } from '../../../domain/schemas'
import { contentRepository, playSound, progressStore } from '../../../services'
import { ReactorGauge } from './ReactorGauge'
import './equilibrium.css'

type Direction = Perturbation['direction']
const labels = { forward: 'Thuận (→)', none: 'Không đổi (=)', backward: 'Nghịch (←)' }
const keys: Record<string, Direction> = {
  ArrowLeft: 'backward', ArrowDown: 'none', ArrowRight: 'forward',
  '1': 'backward', '2': 'none', '3': 'forward',
}

function Reaction({ system }: { system: EquilibriumSystem }) {
  return <>
    <strong>{system.title}</strong>
    <span className="eq-formula">{renderChemInline(system.equation)}</span>
    <span className="eq-tag">{renderChemInline('$' + system.deltaH + '$')} · {system.enthalpyType === 'exothermic' ? 'Tỏa nhiệt' : 'Thu nhiệt'}</span>
  </>
}

export default function EquilibriumGame() {
  const [packs, setPacks] = useState<PackEntry[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [pack, setPack] = useState<EquilibriumPack>()
  const [best, setBest] = useState<Record<string, number>>({})
  const [warning, warn] = useState('')
  const [system, select] = useState<EquilibriumSystem>()
  const [failed, fail] = useState(false)
  const [attempt, retry] = useState(0)
  const [slow, toggle] = useState(false)
  useEffect(() => {
    fail(false)
    let active = true
    contentRepository.getManifest('chem').then(m => {
      if (!active) return
      const list = m.equilibriumPacks
      if (!list?.length) throw new Error('Thiếu gói bài')
      setPacks(list)
      return contentRepository.getEquilibriumPack('chem', selectedId || list[0].id)
    }).then(data => { if (active) setPack(data) }).catch(() => { if (active) fail(true) })
    return () => { active = false }
  }, [attempt, selectedId])
  useEffect(() => {
    progressStore.getSnapshot('chem').then(s => setBest(s.equilibriumBest))
      .catch(() => warn('Không thể đọc kỷ lục.'))
  }, [])

  const done = pack?.systems.filter(item => best[JSON.stringify([pack.id, item.id])] != null).length
  async function save(score: number) {
    if (!pack || !system) return
    const key = JSON.stringify([pack.id, system.id])
    try {
      await progressStore.recordGameBest('chem', 'equilibrium', pack.id, system.id, score)
      setBest(old => ({ ...old, [key]: Math.max(old[key] ?? 0, score) }))
      await progressStore.touchStudyDay('chem')
    } catch { warn('Không thể lưu đầy đủ tiến độ.') }
  }

  return <section className="eq">
    <h1>Cần Gạt Cân Bằng</h1>
    {packs.length > 1 && <div className="eq-packs" role="group" aria-label="Gói bài cân bằng">
      {packs.map(entry => <button type="button" key={entry.id}
        aria-pressed={entry.id === (selectedId || packs[0].id)} onClick={() => {
          if (entry.id === (selectedId || packs[0].id)) return
          setSelectedId(entry.id)
          setPack(undefined)
          select(undefined)
        }}>{entry.title}</button>)}
    </div>}
    {pack && <span className="inline-block w-fit max-w-full rounded-full border border-(--border-strong) bg-(--soft) px-3 py-1 text-sm font-semibold text-(--text-primary) mb-4">
      Đã vượt <span className="font-lab-mono">{done}/{pack.systems.length}</span> hệ
    </span>}
    {warning && <p role="alert">{warning}</p>}
    {system ? <Reactor system={system} slow={slow} save={save} exit={() => select(undefined)}/> :
      pack ? <>
        <p>Chọn hệ để bắt đầu 12 lượt. Mỗi lượt xuất phát từ cân bằng. Coi khí là lí tưởng, các pha rắn luôn còn.
          Khi thêm hoặc bớt chất, giữ nguyên nhiệt độ và thể tích pha khí nếu đề không nêu khác.</p>
        <label><input type="checkbox" role="switch" checked={slow} onChange={e => toggle(e.target.checked)}/>
          Chế độ ôn chậm (tắt đếm ngược 6 giây)</label>
        <div className="eq-systems">{pack.systems.map(s => {
          const score = best[JSON.stringify([pack.id, s.id])]
          return <button className="panel" key={s.id} onClick={() => select(s)}>
            <Reaction system={s}/>
            <small>{score == null ? 'Chưa có kỷ lục' : 'Kỷ lục · ' + score + '/100'}</small>
          </button>
        })}</div>
      </> : failed ? <div role="alert">Không thể tải các hệ cân bằng.{' '}
        <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
      </div> : 'Đang tải…'}
  </section>
}

type Props = { system: EquilibriumSystem; slow: boolean; save: (score: number) => void; exit: () => void }

function chamberTint(system: string, shift: Direction | undefined, stimulus = '') {
  if (system === 'cobalt-complex') {
    return shift === 'forward' ? 'cobalt' : shift === 'backward' ? 'rose' : 'neutral'
  }
  if (system === 'chromate-dichromate') {
    return shift === 'forward' ? 'dichromate' : shift === 'backward' ? 'chromate' : 'neutral'
  }
  if (system === 'n2o4-no2' || system === 'nitrogen-dioxide') {
    return shift === 'forward' ? 'brown' : shift === 'backward' ? 'pale' : 'neutral'
  }
  if (['heat', 'heat-remove', 'compress'].includes(stimulus)) return 'warm'
  if (['cool', 'cool-compress', 'expand', 'double'].includes(stimulus)) return 'cool'
  return 'neutral'
}

function Reactor({ system, slow, save, exit }: Props) {
  const [index, advance] = useState(0)
  const [lives, setLives] = useState<number>(system.lives)
  const [combo, streak] = useState(0)
  const [feedback, explain] = useState('')
  const turn = system.turns[index]
  const total = system.turns.length
  const done = !turn || (!lives && !feedback)
  const score = (remaining: number) => Math.round(100 * (total - system.lives + remaining) / total)
  // Only reveal the chemical shift once the learner has answered.
  const shift = system.turns[feedback ? index : index - 1]?.direction
  const tint = chamberTint(system.id, shift, turn?.id)
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => { panel.current?.focus() }, [index, feedback])

  function next() {
    explain('')
    advance(index + 1)
  }

  function answer(choice?: Direction) {
    const correct = choice === turn.direction
    const remaining = lives - Number(!correct)
    const perfect = index + 1 === total && remaining === system.lives
    playSound(!correct ? 'wrong' : perfect ? 'victory' : 'correct')
    if (index + 1 === total && remaining) save(score(remaining))
    streak(correct ? combo + 1 : 0)
    if (correct) next()
    else {
      setLives(remaining)
      explain(choice ? 'Chưa đúng' : 'Hết giờ')
    }
  }

  return <div className="panel eq-reactor" data-tint={tint} ref={panel} tabIndex={-1} onKeyDown={e => {
    if (feedback && e.key === 'Enter' && !e.repeat && e.target === e.currentTarget) next()
  }}>
    <div className="eq-status">
      <span>Lượt {Math.min(index + 1, total)}/{total}</span>
      <span aria-label={'Còn ' + lives + ' mạng'}>{[0, 1, 2].map(i =>
        <Heart key={i} size={20} fill={i < lives ? 'currentColor' : 'none'}/>)}</span>
      <span>Chuỗi đúng · {combo}</span>
    </div>
    <Reaction system={system}/>
    {done ? <h2 role="status">{score(lives) === 100 && <CelebrationBurst/>}{lives ? 'Lò ổn định · ' + score(lives) + '/100 điểm' : 'Lò mất ổn định'}</h2> : <>
      <ReactorGauge lives={lives} stimulus={turn.id} active={!feedback}/>
      <h2 aria-live="polite">{turn.stimulus}</h2>
      {feedback ? <div className="eq-feedback" role="status">
        <strong>{feedback} · {labels[turn.direction]}</strong>
        <p>{turn.explanation}</p>
        <button className="primary" onClick={next}>Tiếp tục</button>
      </div> : <Levers key={index} seconds={slow ? 0 : system.timePerTurnSec} answer={answer}/>}
    </>}
    <button onClick={exit}>Chọn hệ khác</button>
  </div>
}

function Levers({ seconds, answer }: { seconds: number; answer: (choice?: Direction) => void }) {
  const [deadline] = useState(() => Date.now() + seconds * 1000)
  const [left, update] = useState(seconds * 1000)
  const locked = useRef(false)
  function submit(choice?: Direction) {
    if (locked.current) return
    locked.current = true
    answer(seconds && Date.now() >= deadline ? undefined : choice)
  }
  useEffect(() => {
    function press(e: KeyboardEvent) {
      if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || !Object.hasOwn(keys, e.key)) return
      e.preventDefault()
      submit(keys[e.key])
    }
    window.addEventListener('keydown', press)
    const timer = seconds ? window.setInterval(() => {
      const ms = deadline - Date.now()
      if (ms <= 0) submit()
      else update(ms)
    }, 50) : undefined
    return () => {
      window.removeEventListener('keydown', press)
      window.clearInterval(timer)
    }
  }, [deadline, seconds])
  return <>
    {seconds ? <div className="eq-clock"><progress aria-label="Thời gian còn lại" max={seconds * 1000} value={left}/>
      {Math.ceil(left / 1000)} giây</div> : <small>Ôn chậm · Không giới hạn thời gian</small>}
    <div className="eq-levers">{['←', '↓', '→'].map((arrow, i) => {
      const choice = keys[String(i + 1)]
      return <button key={choice} onClick={() => submit(choice)}>
        {labels[choice]}<small>Phím {i + 1} · {arrow}</small>
      </button>
    })}</div>
  </>
}
