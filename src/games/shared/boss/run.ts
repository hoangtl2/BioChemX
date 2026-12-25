import type { BossExam, BossQuestion } from '../../../domain/schemas'
import { applyComboDamage, gradeBossQuestion, type BossAnswer } from '../../../domain/scoring/bossScoring'

export type Mode = { boss?: string; part?: number; quick?: 5; selection?: string[] }
export type Skill = 'trapHint' | 'firstStepHint' | 'skip' | 'catalyst'
export type Run = {
  version: string
  mode: Mode
  queues: string[][]
  current: string
  seconds: number
  shields: number
  catalystArmed: boolean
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
  if (mode.quick)
    return [
      {
        id: 'quick',
        name: 'Mini-Boss Đột Kích',
        theme: 'lab',
        questionIds: mode.selection ?? [],
      },
    ]
  const ids = new Set(exam.questions.filter((q) => !mode.part || q.part === mode.part).map((q) => q.id))
  return exam.bosses
    .filter((b) => !mode.boss || b.id === mode.boss)
    .map((b) => ({ ...b, questionIds: b.questionIds.filter((id) => ids.has(id)) }))
    .filter((b) => b.questionIds.length)
}

function raidQuestions(exam: BossExam) {
  const pools = parts.map((_, i) => exam.questions.filter((q) => q.part === i + 1))
  const selected: string[] = []
  // Draw once per available part per round, randomizing which parts get extra slots.
  while (selected.length < 5) {
    const round = pools.filter((pool) => pool.length)
    if (!round.length) break
    while (round.length && selected.length < 5) {
      const [pool] = round.splice(Math.floor(Math.random() * round.length), 1)
      selected.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id)
    }
  }
  return selected
}

export function duration(exam: BossExam, count: number, mode: Mode) {
  return mode.quick ? 600 : Math.round((exam.durationMinutes * 60 * count) / exam.questions.length)
}

export function start(exam: BossExam, mode: Mode): Run {
  if (mode.quick) mode = { quick: 5, selection: raidQuestions(exam) }
  const queues = phases(exam, mode).map((b) => b.questionIds)
  const seconds = duration(exam, queues.flat().length, mode)
  return {
    version: exam.updatedAt,
    mode,
    queues,
    current: queues[0][0],
    seconds,
    shields: 5,
    catalystArmed: false,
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
  if (run.mode.quick) {
    const ids = run.mode.selection
    if (
      run.mode.quick !== 5 ||
      !Array.isArray(ids) ||
      ids.length !== 5 ||
      new Set(ids).size !== 5 ||
      ids.some((id) => !exam.questions.some((q) => q.id === id))
    )
      return
  }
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
    return { ...run, shields: run.shields ?? 5, catalystArmed: run.catalystArmed ?? false }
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
  if (run.catalystArmed) hit.damage = grade.baseDamage * hit.multiplier * 2
  return {
    ...run,
    shields: grade.baseDamage === 0 ? Math.max(0, run.shields - 1) : run.shields,
    catalystArmed: false,
    used: run.catalystArmed ? { ...run.used, catalyst: question.id } : run.used,
    streak: hit.nextStreak,
    hits: { ...run.hits, [question.id]: hit },
    answers: { ...run.answers, [question.id]: answer },
  }
}
