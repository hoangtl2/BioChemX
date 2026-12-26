import { describe, expect, it } from 'vitest'
import mock44 from '../../../../public/data/chem/boss-exams/bac-ninh-2026-mock-44.json'
import mock02 from '../../../../public/data/chem/boss-exams/bac-ninh-2026-mock-02.json'
import mock03 from '../../../../public/data/chem/boss-exams/bac-ninh-2026-mock-03.json'
import mock04 from '../../../../public/data/chem/boss-exams/bac-ninh-2026-mock-04.json'
import real0304 from '../../../../public/data/chem/boss-exams/bac-ninh-2025-0304.json'
import type { BossExam, BossQuestion, ShortAnswerQuestion } from '../../schemas'
import { gradeBossQuestion, summarizeBossRun, type BossAnswer } from '../bossScoring'

function perfectAnswers(exam: BossExam): Record<string, BossAnswer> {
  const answers: Record<string, BossAnswer> = {}
  for (const q of exam.questions) {
    if (q.type === 'mcq') answers[q.id] = q.correctIndex
    else if (q.type === 'true_false') {
      answers[q.id] = Object.fromEntries(q.statements.map((s) => [s.label, s.isTrue])) as Record<
        'a' | 'b' | 'c' | 'd',
        boolean
      >
    } else answers[q.id] = q.acceptedAnswers[0]
  }
  return answers
}

describe('shipped Bac Ninh Boss exams end-to-end audit', () => {
  const fullExam = mock44 as BossExam
  const fullExam2 = mock02 as BossExam
  const fullExam3 = mock03 as BossExam
  const fullExam4 = mock04 as BossExam
  const officialSample = real0304 as BossExam

  it('scores all 44-question mock exams as full 20-point provincial exams', () => {
    for (const exam of [fullExam, fullExam2, fullExam3, fullExam4]) {
      const summary = summarizeBossRun(exam.questions, perfectAnswers(exam), exam.scoring)
      expect(summary.isFull20Scale).toBe(true)
      expect(summary.part1).toEqual({ count: 30, earned: 9, max: 9 })
      expect(summary.part2).toEqual({ count: 8, earned: 8, max: 8 })
      expect(summary.part3).toEqual({ count: 6, earned: 3, max: 3 })
      expect(summary.maxPossibleScore).toBe(20)
      expect(summary.totalScore).toBe(20)
      expect(summary.correctCount).toBe(44)
      expect(summary.rank).toBe('S')
    }
  })

  it('accepts Vietnamese decimal commas, tolerance bounds, and spaced statement lists on Part III', () => {
    const byId = new Map<string, BossQuestion>(fullExam.questions.map((q) => [q.id, q]))
    const biodiesel = byId.get('p3-q3') as ShortAnswerQuestion
    const peptide = byId.get('p3-q5') as ShortAnswerQuestion
    const organicList = byId.get('p3-q4') as ShortAnswerQuestion

    expect(gradeBossQuestion(biodiesel, '105,4', fullExam.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(biodiesel, '105,45', fullExam.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(biodiesel, '105,5', fullExam.scoring).pointsEarned).toBe(0)

    expect(gradeBossQuestion(peptide, '14,55', fullExam.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(peptide, '14,554', fullExam.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(peptide, '14,56', fullExam.scoring).pointsEarned).toBe(0)

    expect(gradeBossQuestion(organicList, '1, 3, 4', fullExam.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(organicList, '431', fullExam.scoring).pointsEarned).toBe(0)
  })

  it('applies Bac Ninh stepped scoring curve [0.1, 0.25, 0.5, 1.0] to Part II questions', () => {
    const tf = fullExam.questions.find((q) => q.type === 'true_false')!
    if (tf.type !== 'true_false') throw new Error('expected true_false')
    const expected = [0, 0.1, 0.25, 0.5, 1]
    for (let correct = 0; correct <= 4; correct++) {
      const answer = Object.fromEntries(
        tf.statements.map((s, idx) => [s.label, idx < correct ? s.isTrue : !s.isTrue]),
      ) as Record<'a' | 'b' | 'c' | 'd', boolean>
      const grade = gradeBossQuestion(tf, answer, fullExam.scoring)
      expect(grade.pointsEarned).toBe(expected[correct])
      expect(grade.keepsCombo).toBe(correct >= 3)
      expect(grade.isFullyCorrect).toBe(correct === 4)
    }
  })

  it('scores bac-ninh-2025-0304 sample exam accurately to full credit', () => {
    const summary = summarizeBossRun(
      officialSample.questions,
      perfectAnswers(officialSample),
      officialSample.scoring,
    )
    expect(summary.isFull20Scale).toBe(false)
    expect(summary.totalScore).toBe(summary.maxPossibleScore)
    expect(summary.correctCount).toBe(officialSample.questions.length)
    expect(summary.percentage).toBe(100)
  })

  it('validates Mock 03 Part III comma decimals, exact integers, and boss-question uniqueness', () => {
    const byId = new Map<string, BossQuestion>(fullExam3.questions.map((q) => [q.id, q]))
    const trilinolein = byId.get('p3-q3') as ShortAnswerQuestion
    const scrubber = byId.get('p3-q1') as ShortAnswerQuestion
    const nylon = byId.get('p3-q6') as ShortAnswerQuestion

    expect(gradeBossQuestion(trilinolein, '43,9', fullExam3.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(trilinolein, '43.9', fullExam3.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(trilinolein, '44.0', fullExam3.scoring).pointsEarned).toBe(0)
    expect(gradeBossQuestion(scrubber, '88', fullExam3.scoring).pointsEarned).toBe(0.5)
    expect(gradeBossQuestion(scrubber, '87', fullExam3.scoring).pointsEarned).toBe(0)
    expect(gradeBossQuestion(nylon, '60', fullExam3.scoring).pointsEarned).toBe(0.5)

    for (const exam of [fullExam, fullExam2, fullExam3, fullExam4, officialSample]) {
      const ids = exam.questions.map((q) => q.id)
      expect(new Set(ids).size).toBe(ids.length)
      const assigned = exam.bosses.flatMap((b) => b.questionIds)
      expect(new Set(assigned).size).toBe(ids.length)
    }
  })

  it('validates Mock 04 Part III Vietnamese comma decimals and exact integers', () => {
    const byId = new Map<string, BossQuestion>(fullExam4.questions.map((q) => [q.id, q]))
    const pairs: Array<[string, string, string]> = [
      ['p3-q1', '38', '39'],
      ['p3-q2', '4,76', '4,75'],
      ['p3-q3', '88,64', '88,65'],
      ['p3-q4', '10,26', '10,25'],
      ['p3-q5', '7', '6'],
      ['p3-q6', '74,7', '74,6'],
    ]
    for (const [id, ok, bad] of pairs) {
      const q = byId.get(id) as ShortAnswerQuestion
      expect(gradeBossQuestion(q, ok, fullExam4.scoring).pointsEarned).toBe(0.5)
      expect(gradeBossQuestion(q, bad, fullExam4.scoring).pointsEarned).toBe(0)
    }
  })
})
