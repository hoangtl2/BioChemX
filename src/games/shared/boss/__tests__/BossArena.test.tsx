import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import type { BossExam } from '../../../../domain/schemas'
import { DEFAULT_BOSS_SCORING } from '../../../../domain/scoring/bossScoring'
import { contentRepository, progressStore } from '../../../../services'
import { defaultSubject } from '../../../../subjects'
import BossGame from '../BossGame'

const common = { explanation: 'Giải thích', trapHint: 'Bẫy số 1', firstStepHint: 'Bước đầu' }
const exam: BossExam = {
  schemaVersion: 1,
  subject: defaultSubject.id,
  id: 'sample',
  title: 'Đề mẫu',
  durationMinutes: 10,
  updatedAt: '1',
  topicTags: [],
  scoring: DEFAULT_BOSS_SCORING,
  examMeta: { referenceTitle: 'Tra cứu', atomicMasses: '', notes: [] },
  bosses: [
    { id: 'one', name: 'Boss I', subtitle: '', theme: '', questionIds: ['a', 'b', 'c'] },
    { id: 'two', name: 'Boss II', subtitle: '', theme: '', questionIds: ['d', 'e'] },
  ],
  questions: [
    ...['a', 'b', 'c'].map((id) => ({
      ...common,
      id,
      type: 'mcq' as const,
      part: 1 as const,
      prompt: 'Câu hỏi ' + id,
      numberLabel: 'Câu ' + id,
      correctIndex: 0 as const,
      options: ['Một', 'Hai', 'Ba', 'Bốn'] as [string, string, string, string],
      subStatements: [{ label: 'a', text: 'Ý nháp' }],
    })),
    {
      ...common,
      id: 'd',
      numberLabel: 'Câu d',
      type: 'short_answer',
      part: 3,
      prompt: 'Liệt kê',
      shortAnswerMode: 'statement_list',
      acceptedAnswers: ['123'],
    },
    {
      ...common,
      id: 'e',
      numberLabel: 'Câu e',
      type: 'short_answer',
      part: 3,
      prompt: 'Tính số',
      shortAnswerMode: 'numeric',
      acceptedAnswers: ['12.5'],
    },
  ],
}
beforeEach(() => {
  vi.spyOn(contentRepository, 'getBossExam').mockResolvedValue(exam)
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
})

const launch = <BossGame subject={defaultSubject} examId={exam.id} />
const click = (text: string | RegExp) => fireEvent.click(screen.getByText(text))
const checkpoint = () => progressStore.getBossCheckpoint(defaultSubject.id, exam.id)
const enter = () => fireEvent.keyDown(window, { key: 'Enter' })

it('selects one boss, separates scratch marks, queues a skip and restores damage and skills', async () => {
  const view = render(launch)
  fireEvent.click(await screen.findByText('Boss I'))
  expect(screen.getByText('06:00')).toBeTruthy()
  click('Soi bẫy')
  expect(screen.getByText('Bẫy số 1')).toBeTruthy()
  const mark = screen.getByLabelText('Nháp a đúng')
  fireEvent.click(mark)
  expect(mark.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByText('Chốt đáp án').hasAttribute('disabled')).toBe(true)
  fireEvent.keyDown(window, { key: '1' })
  enter()
  expect(screen.getByText('20 / 30 HP')).toBeTruthy()
  enter()
  click('Bỏ qua chiến thuật')
  expect(screen.getByText('Câu hỏi c')).toBeTruthy()
  expect(await checkpoint()).toMatchObject({
    queues: [['a', 'c', 'b']],
    streak: 1,
    used: { trapHint: 'a', skip: 'b' },
  })
  view.unmount()
  render(launch)
  fireEvent.click(await screen.findByText(/Tiếp tục trận/))
  expect(screen.getByText('20 / 30 HP')).toBeTruthy()
  expect(screen.getByText('Soi bẫy').hasAttribute('disabled')).toBe(true)
  expect(screen.getByText('Bỏ qua chiến thuật').hasAttribute('disabled')).toBe(true)
  click('Một')
  click('Chốt đáp án')
  click('Câu tiếp theo')
  expect(screen.getByText('Câu hỏi b')).toBeTruthy()
})

it('normalizes Part III, records one run and filters review to mistakes', async () => {
  render(launch)
  fireEvent.click(await screen.findByText(/Phần III/))
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '1, 2; 3' } })
  enter()
  expect(screen.getByText('10 / 20 HP')).toBeTruthy()
  enter()
  fireEvent.change(screen.getByRole('textbox'), { target: { value: '12,6' } })
  enter()
  click('Xem tổng kết')
  expect(screen.getByText('0,5 / 1 điểm · 50%')).toBeTruthy()
  expect(screen.getAllByRole('article')).toHaveLength(2)
  click('Chỉ xem câu sai / thiếu ý')
  expect(within(screen.getByRole('article')).getByText('Tính số')).toBeTruthy()
  expect(await checkpoint()).toBeNull()
  expect(await progressStore.getSnapshot(defaultSubject.id)).toMatchObject({ correctAnswers: 1, streak: 1 })
  click('Đấu lại trận này')
  expect(screen.getByText('04:00')).toBeTruthy()
  expect(screen.getByText('Liệt kê')).toBeTruthy()
})

it('pauses a full run, crosses phases with combo and finishes at timeout', async () => {
  render(launch)
  const full = await screen.findByText('Chinh phục nguyên đề')
  vi.useFakeTimers()
  fireEvent.click(full)
  fireEvent.click(screen.getByLabelText('Tạm dừng'))
  act(() => vi.advanceTimersByTime(3000))
  expect(screen.getByText('10:00')).toBeTruthy()
  fireEvent.click(screen.getByLabelText('Tiếp tục'))
  for (let i = 0; i < 3; i++) {
    click('Một')
    enter()
    enter()
  }
  expect(screen.getByText(/Combo ×1.5/)).toBeTruthy()
  expect(screen.getByText('20 / 20 HP')).toBeTruthy()
  act(() => vi.advanceTimersByTime(600000))
  expect(screen.getByText(/Hết giờ/)).toBeTruthy()
  expect(await checkpoint()).toBeNull()
})

it('lists the sample exam and grades three out of four true/false statements', async () => {
  const { default: pack } = await import('../../../../../public/data/chem/boss-exams/bac-ninh-2025-0304.json')
  vi.mocked(contentRepository.getBossExam).mockResolvedValue(pack as BossExam)
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    schemaVersion: 1,
    subject: defaultSubject.id,
    bossExams: [pack],
    detectivePacks: [],
    impostorPacks: [],
  })
  const view = render(<BossGame subject={defaultSubject} />)
  expect(await screen.findByText(pack.title)).toBeTruthy()
  expect(screen.getByText(/90 phút · 3 Boss · 20 câu/)).toBeTruthy()
  view.rerender(<BossGame subject={defaultSubject} examId={pack.id} />)
  fireEvent.click(await screen.findByText(/Phần II · Đúng/))
  click('Mở khóa dòng đầu')
  expect(screen.getByText(/Viết bán phản ứng/)).toBeTruthy()
  for (const row of screen.getAllByRole('group')) fireEvent.click(within(row).getByText('Sai'))
  click('Chốt đáp án')
  expect(screen.getByText(/Đúng một phần · 7,5 sát thương · Combo 1 · \+0,5 điểm/)).toBeTruthy()
  expect(screen.getByText('22,5 / 30 HP')).toBeTruthy()
})
