import type { BossExam, BossQuestion } from '../../../domain/schemas'
import { applyComboDamage, gradeBossQuestion, type BossAnswer } from '../../../domain/scoring/bossScoring'

export type Mode = { boss?: string; part?: number }
export type Skill = 'trapHint' | 'firstStepHint' | 'skip'
export type Run = {
  version: string
  mode: Mode
  queues: string[][]
  current: string
  seconds: number
  streak: number
  hits: Record<string, ReturnType<typeof applyComboDamage>>
  answers: Record<string, BossAnswer>
  used: Partial<Record<Skill, string>>
}

export const parts = ['I', 'II', 'III']
export const clock = (s: number) =>
  [Math.floor(s / 60), s % 60].map((n) => String(n).padStart(2, '0')).join(':')
export const number = (n: number) => n.toLocaleString('vi-VN', { maximumFractionDigits: 2 })

export function phases(exam: BossExam, mode: Mode) {
  const ids = new Set(exam.questions.filter((q) => !mode.part || q.part === mode.part).map((q) => q.id))
  return exam.bosses
    .filter((b) => !mode.boss || b.id === mode.boss)
    .map((b) => ({ ...b, questionIds: b.questionIds.filter((id) => ids.has(id)) }))
    .filter((b) => b.questionIds.length)
}

export function start(exam: BossExam, mode: Mode): Run {
  const queues = phases(exam, mode).map((b) => b.questionIds)
  const seconds = Math.round((exam.durationMinutes * 60 * queues.flat().length) / exam.questions.length)
  return {
    version: exam.updatedAt,
    mode,
    queues,
    current: queues[0][0],
    seconds,
    streak: 0,
    hits: {},
    answers: {},
    used: {},
  }
}

export function restore(exam: BossExam, data: Record<string, unknown> | null) {
  const run = data as Run | null
  if (
    !run ||
    run.version !== exam.updatedAt ||
    !run.mode ||
    !run.answers ||
    !run.hits ||
    !run.used ||
    !Number.isInteger(run.seconds) ||
    run.seconds <= 0 ||
    !Array.isArray(run.queues)
  )
    return
  const expected = phases(exam, run.mode)
  if (expected.length !== run.queues.length || !run.queues.flat().includes(run.current)) return
  if (
    expected.every(
      (b, i) =>
        Array.isArray(run.queues[i]) &&
        b.questionIds.length === run.queues[i].length &&
        b.questionIds.every((id) => run.queues[i].includes(id)),
    )
  )
    return run
}

export function hp(run: Run, queue: string[]) {
  return Math.max(
    0,
    queue.reduce((sum, id) => sum + 10 - (run.hits[id]?.damage ?? 0), 0),
  )
}

export function submit(run: Run, exam: BossExam, question: BossQuestion, answer: BossAnswer) {
  const grade = gradeBossQuestion(question, answer, exam.scoring)
  const hit = applyComboDamage(grade.baseDamage, run.streak, grade.keepsCombo)
  return {
    ...run,
    streak: hit.nextStreak,
    hits: { ...run.hits, [question.id]: hit },
    answers: { ...run.answers, [question.id]: answer },
  }
}
