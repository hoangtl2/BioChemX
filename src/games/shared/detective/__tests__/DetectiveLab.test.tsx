import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import type { DetectivePack } from '../../../../domain/schemas'
import { contentRepository, progressStore } from '../../../../services'
import { defaultSubject } from '../../../../subjects'
import data from '../../../../../public/data/chem/detective/chem12-core.json'
import spectraPack from '../../../../../public/data/chem/detective/chem12-spectra-challenge.json'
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
    schemaVersion: 1, subject: pack.subject, detectivePacks: [pack, spectraPack], bossExams: [], impostorPacks: [],
  })
  vi.spyOn(contentRepository, 'getDetectivePack').mockImplementation(async (_, id) =>
    id === spectraPack.id ? spectraPack as DetectivePack : pack)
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

it('provides fragments and a matching answer for every spectra challenge', () => {
  expect(spectraPack.cases).toHaveLength(6)
  for (const item of spectraPack.cases) {
    expect(item.msData.fragments.length).toBeGreaterThan(0)
    expect(item.candidateChoices.map(choice => choice.id)).toContain(item.correctChoiceId)
  }
})

it('switches to det-25 and updates the mass spectrum readout from the fragment table', async () => {
  click(/Kệ lọ/)
  fireEvent.change(screen.getByLabelText('Bộ lọ bí mật'), { target: { value: 'chem12-spectra-challenge' } })
  fireEvent.click(await screen.findByText('Hai ester cùng khối lượng'))
  click(/Khối lượng mol M \(MS\)/)

  const table = within(screen.getByRole('table'))
  expect(table.getAllByRole('button').map(button => button.textContent)).toEqual(['105', '77', '51', '136'])
  expect(within(table.getByText('136').closest('tr')!).getByText('M⁺')).toBeTruthy()
  const readout = screen.getByText(/^m\/z = 105/, { selector: 'output' })
  const phenyl = table.getByText('77')
  expect(phenyl.getAttribute('aria-pressed')).toBe('false')
  fireEvent.click(phenyl)
  expect(phenyl.getAttribute('aria-pressed')).toBe('true')
  expect(readout.textContent).toBe('m/z = 77 · Ion phenyl [C₆H₅]⁺')
})
