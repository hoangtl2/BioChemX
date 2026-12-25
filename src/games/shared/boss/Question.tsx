import { Check, X } from 'lucide-react'
import { ChemText } from '../../../components/ChemText'
import { ImageLightbox } from '../../../components/ImageLightbox'
import type { BossQuestion } from '../../../domain/schemas'
import type { BossAnswer } from '../../../domain/scoring/bossScoring'

export function Prompt({ q, subject }: { q: BossQuestion; subject: string }) {
  return (
    <>
      <h3 className="tag">{q.numberLabel.replace('•', '·')}</h3>
      <ChemText text={q.prompt} />
      {q.images?.map((img, i) => (
        <ImageLightbox
          key={img}
          src={'./data/' + subject + '/' + img}
          alt={q.numberLabel + ' · Hình ' + (i + 1)}
        />
      ))}
    </>
  )
}

export function answerText(q: BossQuestion, answer?: BossAnswer) {
  if (answer === undefined) return 'Chưa làm'
  if (typeof answer === 'number' && q.type === 'mcq') return 'ABCD'[answer] + '. ' + q.options[answer]
  if (typeof answer === 'object')
    return Object.entries(answer)
      .map(([k, v]) => k + ') ' + (v ? 'Đúng' : 'Sai'))
      .join(' · ')
  return String(answer)
}

export function correct(q: BossQuestion) {
  if (q.type === 'mcq') return answerText(q, q.correctIndex)
  if (q.type === 'short_answer') return q.acceptedAnswers.join(' / ')
  return q.statements.map((s) => s.label + ') ' + (s.isTrue ? 'Đúng' : 'Sai')).join(' · ')
}

export type Notes = Record<string, boolean | undefined>

export function Question({
  q,
  value,
  change,
  notes,
  mark,
  locked,
}: {
  q: BossQuestion
  value?: BossAnswer
  change: (answer: BossAnswer) => void
  notes: Notes
  mark: (notes: Notes) => void
  locked: boolean
}) {
  function result(selected: boolean, right: boolean) {
    return !locked ? undefined : right ? 'right' : selected ? 'wrong' : undefined
  }
  if (q.type === 'true_false') {
    const choices = typeof value === 'object' ? value : { a: null, b: null, c: null, d: null }
    return q.statements.map((s) => (
      <div className="statement" key={s.label}>
        <ChemText text={s.label + ') ' + s.text} />
        <div className="line" role="group" aria-label={'Ý ' + s.label}>
          {[true, false].map((v) => {
            const selected = choices[s.label] === v
            return (
              <button
                key={String(v)}
                disabled={locked}
                aria-pressed={selected}
                className={'choice ' + (result(selected, v === s.isTrue) ?? '')}
                onClick={() => change({ ...choices, [s.label]: v })}
              >
                {v ? 'Đúng' : 'Sai'}
                {locked && (v === s.isTrue ? <Check /> : selected && <X />)}
              </button>
            )
          })}
        </div>
      </div>
    ))
  }
  return (
    <>
      {q.subStatements && <small>Đánh dấu nháp · Nhấn lại để bỏ chọn</small>}
      {q.subStatements?.map((s) => (
        <div className="statement" key={s.label}>
          <ChemText text={'(' + s.label + ') ' + s.text} />
          <div className="line">
            {[true, false].map((v) => (
              <button
                key={String(v)}
                className="pill"
                aria-label={'Nháp ' + s.label + ' ' + (v ? 'đúng' : 'sai')}
                aria-pressed={notes[s.label] === v}
                disabled={locked}
                onClick={() => mark({ ...notes, [s.label]: notes[s.label] === v ? undefined : v })}
              >
                {v ? <Check /> : <X />}
              </button>
            ))}
          </div>
        </div>
      ))}
      {q.type === 'mcq' ? (
        q.options.map((option, i) => (
          <button
            key={i}
            className={'option ' + (result(value === i, q.correctIndex === i) ?? '')}
            disabled={locked}
            aria-pressed={value === i}
            aria-keyshortcuts={String(i + 1)}
            onClick={() => change(i)}
          >
            <b>{'ABCD'[i]}</b>
            <ChemText text={option} />
            {locked && (q.correctIndex === i ? <Check /> : value === i && <X />)}
          </button>
        ))
      ) : (
        <>
          <label className="line">
            Trả lời
            <input
              className="font-lab-mono"
              disabled={locked}
              aria-describedby="format"
              value={typeof value === 'string' ? value : ''}
              onChange={(e) => change(e.target.value)}
            />
            {q.unit && <span className="tag">{q.unit}</span>}
          </label>
          <small id="format">{q.formatHint}</small>
        </>
      )}
    </>
  )
}
