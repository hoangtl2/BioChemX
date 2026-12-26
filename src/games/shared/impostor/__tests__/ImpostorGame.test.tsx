import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import type { ImpostorPack } from '../../../../domain/schemas'
import { contentRepository, progressStore } from '../../../../services'
import { defaultSubject } from '../../../../subjects'
import data from '../../../../../public/data/chem/impostor/chem12-traps.json'
import olympiadPack from '../../../../../public/data/chem/impostor/chem12-olympiad-traps-2.json'
import ImpostorGame from '../ImpostorGame'

const pack = data as ImpostorPack
const item = pack.cases[0]
const click = (name: RegExp) => fireEvent.click(screen.getByRole('button', { name }))

beforeEach(async () => {
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    schemaVersion: 1, subject: pack.subject, detectivePacks: [], bossExams: [], impostorPacks: [pack, olympiadPack],
  })
  vi.spyOn(contentRepository, 'getImpostorPack').mockImplementation(async (_, id) =>
    id === olympiadPack.id ? olympiadPack as ImpostorPack : pack)
  vi.spyOn(progressStore, 'recordImpostorBest')
  vi.spyOn(progressStore, 'touchStudyDay')
  render(<ImpostorGame subject={defaultSubject}/>)
  await screen.findByText(item.title)
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

it('charges five seconds once per valid step and allows a correction retry', () => {
  vi.useFakeTimers()
  click(/Bảo vệ đường/)
  expect(screen.getByRole('timer').textContent).toBe('60 giây')
  click(/Bước 1/)
  expect(screen.getByRole('status').textContent).toContain('Bước này hoàn toàn chính xác!')
  expect(screen.getByText('1 / 3')).toBeTruthy()
  expect(screen.getByRole('timer').textContent).toBe('55 giây')
  expect(screen.getByRole('button', {name: /Bước 1/}).hasAttribute('disabled')).toBe(true)
  click(/Bước 2/)
  click(/Nối cả hai/)
  expect(screen.getByRole('timer').textContent).toBe('50 giây')
  click(/Nối thép với cực âm/)
  expect(screen.getByText('Đã sửa chuẩn')).toBeTruthy()
  click(/Bước 3/)
  expect(screen.getByText('Hết lượt rà lỗi')).toBeTruthy()
})

it('grades untimed corrections and shows the comparison, takeaway and saved best', async () => {
  fireEvent.click(screen.getByRole('switch', {name: /Chế độ ôn thong thả/}))
  click(/Bảo vệ đường/)
  expect(screen.queryByRole('timer')).toBeNull()
  expect(screen.getByText('Ôn thong thả')).toBeTruthy()
  click(/Bước 2/)
  click(/Nối thép với cực âm/)
  expect(screen.getByText('1 / 2')).toBeTruthy()
  click(/Bước 4/)
  click(/Thép là cathode/)
  expect(screen.getByText('Giám khảo xuất sắc!')).toBeTruthy()
  expect(screen.getByText(/Đối chiếu/)).toBeTruthy()
  expect(screen.getAllByText('Sửa chuẩn')).toHaveLength(2)
  expect(screen.getByText(item.takeaway)).toBeTruthy()
  expect(progressStore.recordImpostorBest).toHaveBeenCalledWith('chem', pack.id, item.id, 100)
  expect(progressStore.touchStudyDay).toHaveBeenCalledWith('chem')
  click(/Danh sách hồ sơ/)
  expect(await screen.findByText(/Kỷ lục · 100/)).toBeTruthy()
})

it('ends at the deadline and restarts with a fresh clock', () => {
  vi.useFakeTimers()
  click(/Bảo vệ đường/)
  act(() => vi.advanceTimersByTime(60000))
  expect(screen.getByText('Hết giờ')).toBeTruthy()
  click(/Chấm lại/)
  expect(screen.getByRole('timer').textContent).toBe('60 giây')
  expect(progressStore.recordImpostorBest).toHaveBeenCalledTimes(1)
})

it('provides four steps and valid corrections for imp-25 through imp-30', () => {
  expect(olympiadPack.cases.map(item => item.id)).toEqual(['imp-25', 'imp-26', 'imp-27', 'imp-28', 'imp-29', 'imp-30'])
  for (const item of olympiadPack.cases) {
    expect(item.steps).toHaveLength(4)
    const errors = item.steps.filter(step => step.isImpostor)
    expect(errors.length).toBeGreaterThan(0)
    for (const step of errors) {
      expect(Number.isInteger(step.correctFixIndex)).toBe(true)
      expect(step.correctFixIndex).toBeGreaterThanOrEqual(0)
      expect(step.correctFixIndex).toBeLessThan(step.fixOptions!.length)
    }
  }
})

it('switches to imp-25, shows the titration curve and stamps the incorrect step before grading', async () => {
  fireEvent.change(screen.getByLabelText('Bộ hồ sơ'), { target: { value: 'chem12-olympiad-traps-2' } })
  const title = 'Một đường cong, hai điểm tương đương'
  fireEvent.click(await screen.findByText(title))
  expect(screen.getByAltText(title + ' · Hình 1').getAttribute('src')).toBe('./data/chem/images/na2co3-hcl-titration-curve.svg')
  expect(screen.queryByText('Bắt trúng lỗi!')).toBeNull()
  fireEvent.click(screen.getByText('Bước 3').closest('button')!)
  expect(screen.getByText('Bắt trúng lỗi!')).toBeTruthy()
  fireEvent.click(screen.getByText('Dùng phenolphthalein ở 25,0 mL và methyl orange ở 50,0 mL.').closest('button')!)
  expect(screen.getByText('Giám khảo xuất sắc!')).toBeTruthy()
  expect(progressStore.recordImpostorBest).toHaveBeenCalledWith('chem', 'chem12-olympiad-traps-2', 'imp-25', 100)
})
