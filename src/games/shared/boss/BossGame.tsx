import { useEffect, useState } from 'react'
import { ArrowLeft, Clock, Swords, Zap } from 'lucide-react'
import type { BossExam, PackEntry } from '../../../domain/schemas'
import type { SubjectConfig } from '../../../subjects/types'
import { contentRepository, progressStore } from '../../../services'
import { BossArena } from './BossArena'
import { parts, restore, start, type Run } from './run'
import './boss.css'

type Props = { subject: SubjectConfig; examId?: string }

export default function BossGame({ subject, examId }: Props) {
  const [list, setList] = useState<PackEntry[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, retry] = useState(0)
  const [resume, setResume] = useState<string>()
  useEffect(() => {
    setFailed(false)
    let active = true
    if (examId) return
    setResume(undefined)
    contentRepository
      .getManifest(subject.id)
      .then(m => { if (active) setList(m.bossExams) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [subject, examId, attempt])
  return (
    <div className="boss stack">
      {examId ? (
        <Exam key={examId} subject={subject} id={examId} open resume={resume === examId} />
      ) : (
        <>
          <h1>Đánh Boss Theo Phase</h1>
          {failed ? (
            <div role="alert">Không thể tải danh sách đề.{' '}
              <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
            </div>
          ) : !list ? (
            'Đang tải đề…'
          ) : !list.length ? (
            'Chưa có đề.'
          ) : (
            list.map((entry) => (
              <Exam
                key={'list-' + entry.id}
                subject={subject}
                id={entry.id}
                onResume={() => setResume(entry.id)}
              />
            ))
          )}
        </>
      )}
    </div>
  )
}

function Exam({
  subject,
  id,
  open,
  resume,
  onResume,
}: Props & {
  id: string
  open?: boolean
  resume?: boolean
  onResume?: () => void
}) {
  const [exam, setExam] = useState<BossExam>()
  const [saved, setSaved] = useState<Run>()
  const [run, setRun] = useState<Run>()
  const [error, setError] = useState(false)
  const [attempt, retry] = useState(0)
  const path = '#/' + subject.id + '/boss'
  useEffect(() => {
    setError(false)
    let active = true
    Promise.all([
      contentRepository.getBossExam(subject.id, id),
      progressStore.getBossCheckpoint(subject.id, id),
    ])
      .then(([pack, data]) => {
        if (!active) return
        const checkpoint = restore(pack, data)
        setExam(pack)
        setSaved(checkpoint)
        if (resume) setRun(checkpoint)
      })
      .catch(() => active && setError(true))
    return () => {
      active = false
    }
  }, [subject, id, resume, attempt])

  if (exam && run)
    return (
      <BossArena
        subject={subject}
        exam={exam}
        initial={run}
        choose={() => {
          setSaved(undefined)
          setRun(undefined)
        }}
      />
    )
  return (
    <>
      {open && (
        <a href={path}>
          <ArrowLeft />
          Danh sách đề
        </a>
      )}
      {error ? (
        <div role="alert">Không thể tải đề {id}.{' '}
          <button type="button" className="panel" style={{ minHeight: 44, minWidth: 44, paddingInline: 14 }} onClick={() => retry(n => n + 1)}>Thử lại</button>
        </div>
      ) : !exam ? (
        'Đang tải đề…'
      ) : (
        <section className="panel stack">
          <h2>{exam.title}</h2>
          <p>{exam.subtitle}</p>
          <div className="line font-lab-mono">
            <Clock size={18} />
            {exam.durationMinutes} phút · {exam.bosses.length} Boss · {exam.questions.length} câu
          </div>
          {saved && (
            <a
              className="resume"
              href={path + '/' + id}
              onClick={() => (open ? setRun(saved) : onResume?.())}
            >
              Tiếp tục trận đang dở · {Object.keys(saved.answers).length}/{saved.queues.flat().length} câu
            </a>
          )}
          {!open ? (
            <a className="primary" href={path + '/' + id}>
              Chọn chế độ
            </a>
          ) : (
            <>
              <div className="raid-modes">
                <button className="primary" onClick={() => setRun(start(exam, {}))}>
                  <Swords />
                  Chinh phục nguyên đề
                </button>
                <button
                  className="raid"
                  disabled={exam.questions.length < 5}
                  onClick={() => setRun(start(exam, { quick: 5 }))}
                >
                  <Zap />
                  <span>
                    <b>Đột Kích Nhanh · 5 câu</b>
                    <br />
                    Ngẫu nhiên · 50 HP · 10 phút
                  </span>
                </button>
              </div>
              <h3>Đánh lẻ từng Boss</h3>
              {exam.bosses.map((b) => (
                <button key={b.id} onClick={() => setRun(start(exam, { boss: b.id }))}>
                  {b.name}
                </button>
              ))}
              <h3>Đánh lẻ theo Phần</h3>
              <div className="line">
                {parts.map((p, i) => (
                  <button
                    key={p}
                    disabled={!exam.questions.some((q) => q.part === i + 1)}
                    onClick={() => setRun(start(exam, { part: i + 1 }))}
                  >
                    Phần {p} · {['TN 4 lựa chọn', 'Đúng/Sai 4 ý', 'Trả lời ngắn'][i]}
                  </button>
                ))}
              </div>
            </>
          )}
        </section>
      )}
    </>
  )
}
