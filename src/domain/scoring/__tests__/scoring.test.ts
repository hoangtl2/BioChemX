import { expect, it } from 'vitest'
import type { BossQuestion, McqQuestion, ShortAnswerQuestion, TrueFalseQuestion } from '../../schemas'
import {
  applyComboDamage, DEFAULT_BOSS_SCORING, gradeBossQuestion, isShortAnswerCorrect,
  summarizeBossRun, type BossAnswer,
} from '../bossScoring'
import { calculateDetectiveRank, deductDetectivePoints, DETECTIVE_COSTS } from '../detectiveScoring'
import { calculateImpostorScore, IMPOSTOR_RULES } from '../impostorScoring'

const base = { numberLabel: '1', prompt: '?', explanation: '...' }
const mcq: McqQuestion = {
  ...base, id: 'm', type: 'mcq', part: 1, options: ['A', 'B', 'C', 'D'], correctIndex: 0,
}
const tf: TrueFalseQuestion = {
  ...base, id: 't', type: 'true_false', part: 2, statements: [
    { label: 'a', text: 'A', isTrue: true }, { label: 'b', text: 'B', isTrue: false },
    { label: 'c', text: 'C', isTrue: true }, { label: 'd', text: 'D', isTrue: false },
  ],
}
const short: ShortAnswerQuestion = {
  ...base, id: 's', type: 'short_answer', part: 3, shortAnswerMode: 'numeric', acceptedAnswers: ['12.5'],
}
const full = { a: true, b: false, c: true, d: false }

it('scores the complete 44-question exam exactly', () => {
  const questions: BossQuestion[] = []
  const answers: Record<string, BossAnswer> = {}
  function add(question: BossQuestion, count: number, answer: BossAnswer) {
    for (let i = 0; i < count; i++) {
      const id = question.id + i
      questions.push({ ...question, id })
      answers[id] = answer
    }
  }
  add(mcq, 30, 0)
  add(tf, 8, full)
  add(short, 6, '12,5')
  expect(summarizeBossRun(questions, answers)).toEqual({
    part1: { earned: 9, max: 9, count: 30 },
    part2: { earned: 8, max: 8, count: 8 },
    part3: { earned: 3, max: 3, count: 6 },
    totalScore: 20, maxPossibleScore: 20, isFull20Scale: true,
    percentage: 100, rank: 'S', correctCount: 44,
  })
})

it('includes unanswered questions in partial maxima and excludes partial credit from correctCount', () => {
  expect(summarizeBossRun([mcq, tf, short], { m: 0, t: { ...full, d: null } })).toMatchObject({
    totalScore: 0.8, maxPossibleScore: 1.8, correctCount: 1, isFull20Scale: false,
  })
  expect(summarizeBossRun([], {}).percentage).toBe(0)
  expect(summarizeBossRun([tf], { t: full }, { ...DEFAULT_BOSS_SCORING, part2: 20 }))
    .toMatchObject({ totalScore: 20, maxPossibleScore: 20, isFull20Scale: false })
})

it.each([0, 1, 2, 3, 4])('grades %i matching statements', k => {
  const answer = { a: k >= 1, b: k < 2, c: k >= 3, d: k < 4 }
  expect(gradeBossQuestion(tf, answer)).toEqual({
    pointsEarned: [0, 0.1, 0.25, 0.5, 1][k], baseDamage: k * 2.5,
    keepsCombo: k >= 3, isFullyCorrect: k === 4,
  })
})

it('triggers on hit three, rounds fractional damage and resets on a miss', () => {
  expect(applyComboDamage(10, 1, true).damage).toBe(10)
  expect(applyComboDamage(10, 2, true)).toEqual({ nextStreak: 3, multiplier: 1.5, damage: 15 })
  expect(applyComboDamage(7.5, 3, true).damage).toBe(11.3)
  expect(applyComboDamage(5, 4, false)).toEqual({ nextStreak: 0, multiplier: 1, damage: 5 })
  expect(gradeBossQuestion(mcq, 1).baseDamage).toBe(0)
  expect(gradeBossQuestion(short, '12,5').baseDamage).toBe(10)
})

it('compares decimal values inclusively and rejects malformed or blank inputs', () => {
  const q = { ...short, acceptedAnswers: ['0', '12,5'], numericTolerance: 0.01 }
  for (const raw of ['12.50', ' 12,51 ', '12.49']) expect(isShortAnswerCorrect(raw, q)).toBe(true)
  for (const raw of ['', ' ', '12.511', '12,5.0', '0x0']) expect(isShortAnswerCorrect(raw, q)).toBe(false)
})

it('normalizes list separators but respects order', () => {
  const q: ShortAnswerQuestion = { ...short, shortAnswerMode: 'statement_list', acceptedAnswers: ['123'] }
  for (const raw of ['1, 2, 3', '123', '1;2-3', '1.2.3']) expect(isShortAnswerCorrect(raw, q)).toBe(true)
  expect(isShortAnswerCorrect('321', q)).toBe(false)
})

it('deducts clue costs and clamps wrong guesses at zero', () => {
  expect(deductDetectivePoints(DETECTIVE_COSTS.initialBudget, DETECTIVE_COSTS.ir)).toBe(90)
  expect(deductDetectivePoints(10, DETECTIVE_COSTS.wrongGuess)).toBe(0)
  expect([70, 69, 50, 49, 25, 24].map(calculateDetectiveRank)).toEqual(['S', 'A', 'A', 'B', 'B', 'C'])
})

it('weights catches by time, penalizes strikes and bounds practice scores', () => {
  const run = { caughtCount: 2, totalImpostors: 2, remainingSec: 30,
    timeLimitSec: IMPOSTOR_RULES.defaultTimeSec, strikes: 0, untimed: false }
  expect(calculateImpostorScore(run)).toBe(90)
  expect(calculateImpostorScore({ ...run, caughtCount: 1, strikes: 1 })).toBe(40)
  expect(calculateImpostorScore({ ...run, remainingSec: 0, untimed: true })).toBe(100)
  expect(calculateImpostorScore({ ...run, caughtCount: 0, strikes: 3 })).toBe(0)
  expect(calculateImpostorScore({ ...run, totalImpostors: 0 })).toBe(0)
  expect(calculateImpostorScore({ ...run, remainingSec: 90 })).toBe(100)
})
