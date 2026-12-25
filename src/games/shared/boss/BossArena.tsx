import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowLeft,
  BookOpen,
  Check,
  Circle,
  CircleDashed,
  Flame,
  Lightbulb,
  Pause,
  Play,
  ScanEye,
  SkipForward,
  X,
} from 'lucide-react'
import { ChemText } from '../../../components/ChemText'
import { ReferenceModal } from '../../../components/ReferenceModal'
import type { BossExam } from '../../../domain/schemas'
import { gradeBossQuestion, summarizeBossRun, type BossAnswer } from '../../../domain/scoring/bossScoring'
import { progressStore } from '../../../services'
import type { SubjectConfig } from '../../../subjects/types'
import { clock, hp, number, phases, start, submit, type Run, type Skill } from './run'
import { correct, Prompt, Question, type Notes } from './Question'
import { Summary } from './Summary'

const skills = [
  ['trapHint', 'Soi bẫy', ScanEye],
  ['firstStepHint', 'Mở khóa dòng đầu', Lightbulb],
  ['skip', 'Bỏ qua chiến thuật', SkipForward],
] as const

type Props = { subject: SubjectConfig; exam: BossExam; initial: Run; choose: () => void }

export function BossArena({ subject, exam, initial, choose }: Props) {
  const [run, setRun] = useState(initial)
  const [paused, setPaused] = useState(false)
  const [reference, setReference] = useState(false)
  const [finished, setFinished] = useState(false)
  const [drafts, setDrafts] = useState<Record<string, BossAnswer>>({})
  const [notes, setNotes] = useState<Record<string, Notes>>({})
  const [expanded, setExpanded] = useState(false)
  const recorded = useRef(false)
  const sheet = useRef<HTMLElement>(null)
  const { current, queues, answers, hits, used, seconds, streak } = run
  const bosses = useMemo(() => phases(exam, run.mode), [exam, run.mode])
  const byId = useMemo(() => new Map(exam.questions.map((q) => [q.id, q])), [exam])
  const questions = useMemo(
    () => bosses.flatMap((b) => b.questionIds.map((id) => byId.get(id)!)),
    [bosses, byId],
  )
  const index = queues.findIndex((queue) => queue.includes(current))
  const queue = queues[index]
  const boss = bosses[index]
  const q = byId.get(current)!
  const pending = queues.flat().filter((id) => !hits[id])
  const hit = hits[current]
  const value = answers[current] ?? drafts[current]
  const ready =
    typeof value === 'object'
      ? Object.values(value).every((v) => v !== null)
      : typeof value === 'number' || !!value?.trim()
  const grade = gradeBossQuestion(q, answers[current], exam.scoring)
  const health = hp(run, queue)
  const max = queue.length * 10
  const cleared = queues.filter((ids) => !hp(run, ids)).length
  const done = finished || seconds === 0
  const active = pending.length > 0 && !paused && !done

  useEffect(() => {
    if (!active) return
    let last = Date.now()
    const timer = window.setInterval(() => {
      const elapsed = Math.floor((Date.now() - last) / 1000)
      last += elapsed * 1000
      setRun((r) => ({ ...r, seconds: Math.max(0, r.seconds - elapsed) }))
    }, 1000)
    return () => clearInterval(timer)
  }, [active])

  useEffect(() => {
    if (done) {
      if (recorded.current) return
      recorded.current = true
      const result = summarizeBossRun(questions, answers, exam.scoring)
      void progressStore.clearBossCheckpoint(subject.id, exam.id)
      void progressStore.recordBossRun(subject.id, {
        bossesCleared: cleared,
        correctAnswers: result.correctCount,
        score: result.totalScore,
      })
      void progressStore.touchStudyDay(subject.id)
    } else {
      void progressStore.saveBossCheckpoint(subject.id, exam.id, run)
    }
  }, [run, done, subject, exam, questions, answers, cleared])

  function move(id: string) {
    setRun({ ...run, current: id })
    setExpanded(false)
  }
  useEffect(() => {
    sheet.current?.focus({ preventScroll: true })
    sheet.current?.closest('main')?.scrollIntoView?.()
  }, [current, done])

  useEffect(() => {
    if (hit) sheet.current?.querySelector('[role=status]')?.scrollIntoView?.({ block: 'nearest' })
  }, [hit])

  function action() {
    if (hit) {
      if (pending.length) move(pending[0])
      else setFinished(true)
    } else if (ready) setRun(submit(run, exam, q, value))
  }
  function change(answer: BossAnswer) {
    setDrafts({ ...drafts, [current]: answer })
  }
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        paused ||
        done ||
        e.repeat ||
        e.isComposing ||
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        document.querySelector('dialog[open]')
      )
        return
      if (e.key === 'Enter') {
        if (
          e.target instanceof Element &&
          e.target.closest('a,button:not(.option,[aria-pressed=true].choice)')
        )
          return
        e.preventDefault()
        action()
      } else if (!hit && q.type === 'mcq' && /^[1-4]$/.test(e.key)) {
        change(Number(e.key) - 1)
        sheet.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })

  function useCard(skill: Skill) {
    const next = { ...run, used: { ...used, [skill]: current } }
    if (skill === 'skip') {
      next.queues = queues.map((ids) =>
        ids === queue ? [...ids.filter((id) => id !== current), current] : ids,
      )
      next.current = next.queues[index].find((id) => !hits[id])!
    }
    setRun(next)
    setExpanded(false)
  }

  if (done)
    return (
      <Summary
        exam={exam}
        questions={questions}
        run={run}
        cleared={cleared}
        elapsed={start(exam, run.mode).seconds - seconds}
        choose={choose}
        retry={() => {
          recorded.current = false
          setDrafts({})
          setNotes({})
          setReference(false)
          setExpanded(false)
          setFinished(false)
          setRun(start(exam, run.mode))
        }}
      />
    )

  return (
    <div className="arena stack">
      <section className="panel stack hud">
        <div className="line">
          <a href={'#/' + subject.id + '/boss'}>
            <ArrowLeft />
            Danh sách đề
          </a>
          <button disabled={paused} onClick={() => setReference(true)}>
            <BookOpen />
            Bảng Tra Cứu
          </button>
          <button
            className="font-lab-mono"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Tiếp tục' : 'Tạm dừng'}
          >
            {paused ? <Play /> : <Pause />}
            {clock(seconds)}
          </button>
        </div>
        <h2>
          Boss {index + 1}/{bosses.length} · {boss.name.replace(/^Boss [IVX\d]+:\s*/i, '')}
        </h2>
        <div className="line">
          <strong className="font-lab-mono">
            {number(health)} / {max} HP
          </strong>
          {!health && queue.some((id) => !hits[id]) && <b>Overkill</b>}
          <span className={'tag line ' + (streak >= 3 ? 'hot' : '')}>
            <Flame />
            Combo {streak >= 3 && '×1.5 · '}
            {streak}
          </span>
        </div>
        <div
          key={boss.id}
          className="hp"
          role="meter"
          aria-label="HP Boss"
          aria-valuenow={health}
          aria-valuemin={0}
          aria-valuemax={max}
          style={{ backgroundSize: 100 / queue.length + '% 100%' }}
        >
          <i style={{ width: (100 * health) / max + '%' }} />
          <i style={{ width: (100 * health) / max + '%' }} />
        </div>
      </section>
      {reference && (
        <ReferenceModal subject={subject} examMeta={exam.examMeta} onClose={() => setReference(false)} />
      )}
      {paused ? (
        <h2 className="panel">Đã tạm dừng</h2>
      ) : (
        <div className="battle">
          <article ref={sheet} tabIndex={-1} className="panel stack sheet">
            <Prompt q={q} subject={subject.id} />
            {skills.map(
              ([skill, label]) =>
                skill !== 'skip' &&
                used[skill] === current && (
                  <div className="notice" key={skill}>
                    <b>{label}</b>
                    <ChemText text={q[skill]!} />
                  </div>
                ),
            )}
            <Question
              q={q}
              value={value}
              change={change}
              locked={!!hit}
              notes={notes[current] ?? {}}
              mark={(marks) => setNotes({ ...notes, [current]: marks })}
            />
            {hit && (
              <div
                role="status"
                className={
                  'notice stack ' + (grade.isFullyCorrect ? 'right' : grade.baseDamage ? '' : 'wrong')
                }
              >
                <b>
                  {grade.isFullyCorrect ? 'Đúng' : grade.baseDamage ? 'Đúng một phần' : 'Sai'} ·{' '}
                  {number(hit.damage)} sát thương · Combo {hit.nextStreak}
                  {hit.multiplier > 1 && ' ×1.5'} · +{number(grade.pointsEarned)} điểm
                </b>
                <ChemText text={'Đáp án đúng: ' + correct(q)} />
                <ChemText text={q.explanation} />
              </div>
            )}
            <button className="primary" disabled={!hit && !ready} onClick={action}>
              {!hit ? 'Chốt đáp án' : pending.length ? 'Câu tiếp theo' : 'Xem tổng kết'}
            </button>
          </article>
          <aside className="panel stack">
            <button className="compact" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              Kỹ năng & bản đồ · {boss.questionIds.indexOf(current) + 1}/{queue.length}
            </button>
            <div className={'stack tactics ' + (expanded ? 'expanded' : '')}>
              <h3>Kỹ năng · Mỗi thẻ một lần</h3>
              {skills.map(([skill, label, Icon]) => {
                const unavailable = skill === 'skip' ? queue.filter((id) => !hits[id]).length < 2 : !q[skill]
                const reason = used[skill]
                  ? 'Đã dùng'
                  : hit
                    ? 'Đã chốt đáp án'
                    : unavailable
                      ? skill === 'skip'
                        ? 'Chỉ còn một câu'
                        : 'Câu này không có gợi ý'
                      : ''
                return (
                  <button key={skill} title={reason} disabled={!!reason} onClick={() => useCard(skill)}>
                    <Icon />
                    {label}
                    {used[skill] && <Check />}
                  </button>
                )
              })}
              <h3>Bản đồ câu hỏi</h3>
              <div className="qmap">
                {boss.questionIds.map((id, i) => {
                  const item = byId.get(id)!
                  const g = gradeBossQuestion(item, answers[id], exam.scoring)
                  const [Icon, status, tone] = !hits[id]
                    ? ([Circle, 'Chưa làm', ''] as const)
                    : g.isFullyCorrect
                      ? ([Check, 'Đúng', 'right'] as const)
                      : g.baseDamage
                        ? ([CircleDashed, 'Đúng một phần', 'hot'] as const)
                        : ([X, 'Sai', 'wrong'] as const)
                  const label = item.numberLabel + ' · ' + status + (id === current ? ' · Đang xem' : '')
                  return (
                    <button
                      key={id}
                      className={tone}
                      aria-current={id === current}
                      aria-label={label}
                      title={label}
                      onClick={() => move(id)}
                    >
                      {i + 1}
                      <Icon size={13} />
                    </button>
                  )
                })}
              </div>
              <div className="legend">
                <span>
                  <Circle />
                  Chưa làm
                </span>
                <span>
                  <Check />
                  Đúng
                </span>
                <span>
                  <CircleDashed />
                  Đúng một phần
                </span>
                <span>
                  <X />
                  Sai
                </span>
              </div>
              <small>
                Đã chốt {questions.length - pending.length}/{questions.length} câu
              </small>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
