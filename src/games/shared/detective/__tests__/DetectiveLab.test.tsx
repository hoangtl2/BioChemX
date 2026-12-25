import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import type { DetectivePack } from '../../../../domain/schemas'
import { contentRepository, progressStore } from '../../../../services'
import { defaultSubject } from '../../../../subjects'
import data from '../../../../../public/data/chem/detective/chem12-core.json'
import DetectiveLab from '../DetectiveLab'

const pack = data as DetectivePack
const button = (name: RegExp) => screen.getByRole('button', { name })
const click = (name: RegExp) => fireEvent.click(button(name))

beforeEach(async () => {
  Object.assign(HTMLDialogElement.prototype, {
    showModal(this: HTMLDialogElement) { this.open = true },
    close(this: HTMLDialogElement) { this.open = false },
  })
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    schemaVersion: 1, subject: pack.subject, detectivePacks: [pack], bossExams: [], impostorPacks: [],
  })
  vi.spyOn(contentRepository, 'getDetectivePack').mockResolvedValue(pack)
  vi.spyOn(progressStore, 'recordDetectiveBest').mockResolvedValue()
  vi.spyOn(progressStore, 'touchStudyDay').mockResolvedValue()
  render(<DetectiveLab subject={defaultSubject}/>)
  fireEvent.click(await screen.findByRole('button', {name: /Giọt hương/}))
})
afterEach(() => {
  vi.restoreAllMocks()
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'showModal')
  Reflect.deleteProperty(HTMLDialogElement.prototype, 'close')
})

it('charges each instrument once, eliminates a wrong answer and records the remaining score', () => {
  click(/Phổ IR/)
  expect(screen.getByText(/90 điểm/)).toBeTruthy()
  expect(screen.getByRole('img',{name:/Phổ IR/}).tagName).toBe('svg')
  expect(button(/Phổ IR/).hasAttribute('disabled')).toBe(true)
  click(/Khối lượng mol/)
  expect(screen.getByText(/75 điểm/)).toBeTruthy()
  expect(screen.getByRole('img',{name:/Phổ MS/}).tagName).toBe('svg')
  click(/Thuốc thử Tollens/)
  expect(screen.getByText(/60 điểm/)).toBeTruthy()
  expect(screen.getByRole('img',{name:'Ống nghiệm'}).tagName).toBe('svg')
  expect(screen.getByText('Không có gương bạc.')).toBeTruthy()
  click(/Chốt danh tính/)
  click(/Methyl benzoate/)
  expect(within(screen.getByRole('dialog')).getByText(/45 điểm/)).toBeTruthy()
  expect(button(/Methyl benzoate/).hasAttribute('disabled')).toBe(true)
  click(/Methyl anthranilate/)
  expect(progressStore.recordDetectiveBest).toHaveBeenCalledWith(pack.subject,pack.id,pack.cases[0].id,45)
  expect(progressStore.touchStudyDay).toHaveBeenCalledWith(pack.subject)
  expect(screen.getByText(pack.cases[0].optimalPathNote)).toBeTruthy()
  click(/Lọ tiếp theo/)
  expect(screen.getByText(/Tinh thể M/)).toBeTruthy()
  expect(screen.getByText(/100 điểm/)).toBeTruthy()
})

it('reveals the solution without a win when a guess exhausts the budget', () => {
  click(/Gợi ý đặc trưng/)
  for (const reagent of pack.reagentCatalog.slice(0,5)) click(new RegExp(reagent.label.replace(/[()]/g, '.')))
  expect(button(/Phổ IR/).textContent).toContain('Không đủ điểm vốn')
  click(/Chốt danh tính/)
  click(/Methyl benzoate/)
  expect(screen.getByText(pack.cases[0].name)).toBeTruthy()
  expect(screen.getByText(pack.cases[0].optimalPathNote)).toBeTruthy()
  expect(progressStore.recordDetectiveBest).not.toHaveBeenCalled()
})
