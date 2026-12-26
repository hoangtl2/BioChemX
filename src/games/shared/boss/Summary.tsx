import { CelebrationBurst } from '../../../components/CelebrationBurst'
import { useState, useRef, useEffect } from 'react'
import { ChemText } from '../../../components/ChemText'
import type { BossExam, BossQuestion } from '../../../domain/schemas'
import { gradeBossQuestion, summarizeBossRun } from '../../../domain/scoring/bossScoring'
import { clock, number, parts, type Run } from './run'
import { answerText, correct, Prompt } from './Question'

export function Summary({
  exam,
  questions,
  run,
  cleared,
  elapsed,
  retry,
  choose,
}: {
  exam: BossExam
  questions: BossQuestion[]
  run: Run
  cleared: number
  elapsed: number
  retry: () => void
  choose: () => void
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    heading.current?.focus()
  }, [])
  const [errors, setErrors] = useState(false)
  const score = summarizeBossRun(questions, run.answers, exam.scoring)
  const review = questions.filter(
    (q) => !errors || !gradeBossQuestion(q, run.answers[q.id], exam.scoring).isFullyCorrect,
  )
  return (
    <>
      <section className="panel stack boss-summary">
        {cleared === run.queues.length && (score.rank === 'S' || score.rank === 'A') && <CelebrationBurst />}
        <h1 tabIndex={-1} ref={heading}>
          {run.seconds ? 'Tổng kết' : 'Hết giờ'} · Hạng {score.rank}
        </h1>
        {run.shields === 5 && questions.every((q) => run.hits[q.id]) && (
          <strong className="seal">Hạ Boss không trầy xước (Flawless)</strong>
        )}
        <h2 className="font-lab-mono">
          {number(score.totalScore)} / {number(score.maxPossibleScore)} điểm
          {score.isFull20Scale ? (
            <span className="tag">Thang 20</span>
          ) : (
            ' · ' + number(score.percentage) + '%'
          )}
        </h2>
        <p>
          Đã hạ {cleared}/{run.queues.length} Boss · Thời gian {clock(elapsed)}
        </p>
        <table className="breakdown">
          <thead>
            <tr>
              <th>Phần</th>
              <th>Số câu</th>
              <th>Điểm</th>
              <th>Tối đa</th>
            </tr>
          </thead>
          <tbody>
            {[score.part1, score.part2, score.part3].map((p, i) => (
              <tr key={i}>
                <th>{parts[i]}</th>
                <td>{p.count}</td>
                <td>{number(p.earned)}</td>
                <td>{number(p.max)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="line">
          <button className="primary" onClick={retry}>
            Đấu lại trận này
          </button>
          <button onClick={choose}>Chọn chế độ / đề khác</button>
          <a href={'#/' + exam.subject}>Về Phòng Lab</a>
        </div>
      </section>
      <div className="line">
        <button aria-pressed={!errors} onClick={() => setErrors(false)}>
          Tất cả câu
        </button>
        <button aria-pressed={errors} onClick={() => setErrors(true)}>
          Chỉ xem câu sai / thiếu ý
        </button>
      </div>
      {!review.length && <p>Không có câu sai hoặc thiếu ý.</p>}
      {review.map((q) => (
        <article className="panel stack" key={q.id}>
          <Prompt q={q} subject={exam.subject} />
          {(q.type === 'true_false' ? q.statements : q.subStatements)?.map((s) => (
            <ChemText key={s.label} text={'(' + s.label + ') ' + s.text} />
          ))}
          <ChemText text={'Bạn trả lời: ' + answerText(q, run.answers[q.id])} />
          <ChemText text={'Đáp án đúng: ' + correct(q)} />
          <h3>Lời giải</h3>
          <ChemText text={q.explanation} />
        </article>
      ))}
    </>
  )
}
