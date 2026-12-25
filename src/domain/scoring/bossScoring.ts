import type { BossQuestion, BossScoringConfig, ShortAnswerQuestion, TrueFalseStatement } from '../schemas'

export const DEFAULT_BOSS_SCORING: BossScoringConfig = {
  part1: 0.3, part2: 1, part2Curve: [0.1, 0.25, 0.5, 1], part3: 0.5,
}

export type BossAnswer = number | Record<TrueFalseStatement['label'], boolean | null> | string

export function normalizeShortAnswer(raw: string, mode: ShortAnswerQuestion['shortAnswerMode']) {
  const text = raw.trim().toLowerCase()
  return mode === 'numeric' ? text.replace(',', '.') : text.replace(/[\s,;.-]/g, '')
}

function decimal(text: string) {
  return /^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/.test(text) ? Number(text) : NaN
}

export function isShortAnswerCorrect(raw: string, question: ShortAnswerQuestion) {
  const { shortAnswerMode: mode, acceptedAnswers, numericTolerance = 0 } = question
  const value = normalizeShortAnswer(raw, mode)
  if (!value) return false
  return acceptedAnswers.some(answer => {
    const expected = normalizeShortAnswer(answer, mode)
    if (mode === 'statement_list') return value === expected
    const a = decimal(value)
    const b = decimal(expected)
    if (!Number.isFinite(a) || !Number.isFinite(b)) return false
    if (!numericTolerance) return a === b
    // Allow floating-point roundoff at the inclusive tolerance boundary.
    return Math.abs(a - b) <= numericTolerance + Number.EPSILON * Math.max(Math.abs(a), Math.abs(b))
  })
}

export function gradeBossQuestion(
  question: BossQuestion, answer: BossAnswer | undefined, scoring = DEFAULT_BOSS_SCORING,
) {
  if (question.type === 'true_false') {
    const matches = question.statements.filter(({ label, isTrue }) =>
      typeof answer === 'object' && answer?.[label] === isTrue).length
    return {
      pointsEarned: matches ? scoring.part2 * scoring.part2Curve[matches - 1] : 0,
      baseDamage: matches * 2.5,
      keepsCombo: matches >= 3,
      isFullyCorrect: matches === 4,
    }
  }
  const correct = question.type === 'mcq'
    ? answer === question.correctIndex
    : typeof answer === 'string' && isShortAnswerCorrect(answer, question)
  const points = question.part === 1 ? scoring.part1 : scoring.part3
  return {
    pointsEarned: correct ? points : 0,
    baseDamage: correct ? 10 : 0,
    keepsCombo: correct,
    isFullyCorrect: correct,
  }
}

export function applyComboDamage(baseDamage: number, currentStreak: number, keepsCombo: boolean) {
  const nextStreak = keepsCombo ? currentStreak + 1 : 0
  const multiplier = nextStreak >= 3 ? 1.5 : 1
  const damage = keepsCombo ? Math.round(baseDamage * multiplier * 10) / 10 : baseDamage
  return { nextStreak, multiplier, damage }
}

const clean = (value: number) => Number(value.toFixed(10))

export function summarizeBossRun(
  questions: readonly BossQuestion[],
  answers: Partial<Record<string, BossAnswer>>,
  scoring = DEFAULT_BOSS_SCORING,
) {
  const parts = {
    part1: { earned: 0, max: 0, count: 0 },
    part2: { earned: 0, max: 0, count: 0 },
    part3: { earned: 0, max: 0, count: 0 },
  }
  let correctCount = 0
  for (const question of questions) {
    const key = `part${question.part}` as const
    const grade = gradeBossQuestion(question, answers[question.id], scoring)
    parts[key].count++
    parts[key].earned += grade.pointsEarned
    parts[key].max += scoring[key]
    if (grade.isFullyCorrect) correctCount++
  }
  const { part1, part2, part3 } = parts
  for (const part of Object.values(parts)) {
    part.earned = clean(part.earned)
    part.max = clean(part.max)
  }
  const totalScore = clean(part1.earned + part2.earned + part3.earned)
  const maxPossibleScore = clean(part1.max + part2.max + part3.max)
  const isFull20Scale = maxPossibleScore === 20 &&
    part1.count === 30 && part2.count === 8 && part3.count === 6
  const percentage = maxPossibleScore ? clean(100 * totalScore / maxPossibleScore) : 0
  const rank = percentage >= 90 ? 'S' : percentage >= 75 ? 'A' : percentage >= 50 ? 'B' : 'C'
  return { ...parts, totalScore, maxPossibleScore, isFull20Scale, percentage, rank, correctCount } as const
}
