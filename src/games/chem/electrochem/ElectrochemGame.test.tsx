import { fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import data from '../../../../public/data/chem/electrochem/chem12-cells.json'
import olympiad from '../../../../public/data/chem/electrochem/chem12-olympiad-cells.json'
import applied from '../../../../public/data/chem/electrochem/chem12-applied-cells.json'
import type { ElectrochemPack } from '../../../domain/schemas'
import { contentRepository, progressStore } from '../../../services'
import ElectrochemGame from './ElectrochemGame'
import { blank, errors, points } from './grading'

const pack = data as ElectrochemPack
afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

it('checks both electrodes, flows and inclusive voltage limits for each pin', () => {
  const cells = pack.cases.filter(c => c.mode === 'galvani')
  expect(cells.map(c => c.targetVoltage)).toEqual([1.103,.459,1.562,.780,2.696,1.239])
  cells.forEach(c => {
    const answer = { ...blank, anode:c.targetAnodeId, cathode:c.targetCathodeId,
      electrons:'anode_to_cathode', ions:'to_cathode', voltage:String(c.targetVoltage) }
    for (const delta of [-.01,0,.01]) {
      expect(errors(c,{ ...answer, voltage:(c.targetVoltage+delta).toFixed(3) })).toEqual([])
    }
    for (const voltage of ['', 'NaN', String(c.targetVoltage+.011)]) {
      expect(errors(c,{ ...answer, voltage })).toEqual(['E°pin'])
    }
    expect(errors(c,{ ...blank, voltage:answer.voltage })).toHaveLength(4)
  })
  expect(points(8)).toBe(40)
})

it('requires exact discharge sequences and product answers', () => {
  const cells = pack.cases.filter(c => c.mode === 'electrolysis')
  expect(cells.map(c => c.productQuestion.correctIndex)).toEqual([1,2,0,1,1,2])
  for (const c of cells) {
    const answer = { ...blank, anodeOrder:c.anodeOrder, cathodeOrder:c.cathodeOrder, product:c.productQuestion.correctIndex }
    expect(errors(c,answer)).toEqual([])
    expect(errors(c,{ ...answer, product:-1, anodeOrder:[], cathodeOrder:[] })).toHaveLength(3)
    if (c.cathodeOrder.length > 1)
      expect(errors(c,{ ...answer, cathodeOrder:[...c.cathodeOrder].reverse() })).toHaveLength(1)
  }
})

async function start() {
  vi.spyOn(contentRepository,'getManifest').mockResolvedValue({
    subject:'chem', schemaVersion:1, bossExams:[], impostorPacks:[], detectivePacks:[], electrochemPacks:[pack],
  })
  vi.spyOn(contentRepository,'getElectrochemPack').mockResolvedValue(pack)
  render(<ElectrochemGame/>)
  await screen.findByText('Pin Galvani')
}

it('keeps correct settings across tabs and records the corrected score and study day', async () => {
  await start()
  const selects = screen.getAllByRole('combobox')
  ;['zn','cu','anode_to_cathode','to_cathode'].forEach((value,i) => fireEvent.change(selects[i],{ target:{ value } }))
  fireEvent.click(screen.getByText(/Kiểm tra ·/))
  expect(screen.getByText(/Ngắn mạch/).textContent).toContain('Kiểm tra lại E°pin')
  fireEvent.click(screen.getByText('Bình Điện Phân'))
  fireEvent.click(screen.getByText('Pin Galvani'))
  fireEvent.change(screen.getByRole('textbox'),{ target:{ value:'1,10' } })
  fireEvent.click(screen.getByText(/Kiểm tra ·/))
  await screen.findByText('Kỷ lục · 85 điểm')
  expect(screen.getByText('1,103 V')).toBeTruthy()
  const snapshot = await progressStore.getSnapshot('chem')
  expect(snapshot.electrochemBest[JSON.stringify([pack.id,'zn-cu'])]).toBe(85)
  expect(snapshot.lastStudyDay).not.toBeNull()
})

it('shows oxygen and a copper deposit for inert graphite', async () => {
  await start()
  fireEvent.click(screen.getByText('Bình Điện Phân'))
  const rows = document.querySelectorAll<HTMLElement>('.ec-row')
  for (const row of rows) fireEvent.click(within(row).getAllByRole('button')[1])
  fireEvent.click(within(rows[1]).getAllByRole('button')[0])
  fireEvent.click(screen.getByText('Giảm'))
  fireEvent.click(screen.getByText(/Kiểm tra ·/))
  await screen.findByText('Kỷ lục · 100 điểm')
  expect(screen.getByText('O₂')).toBeTruthy()
  expect(screen.getByText('Cu bám')).toBeTruthy()
})

it('starts a fresh experiment when switching packs with matching case ids', async () => {
  const second = { ...pack, id: 'second', title: 'Điện hóa nâng cao',
    cases: pack.cases.map(c => ({ ...c, title: 'Nâng cao ' + c.title })) }
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    subject: 'chem', schemaVersion: 1, bossExams: [], impostorPacks: [], detectivePacks: [], electrochemPacks: [pack, second],
  })
  vi.spyOn(contentRepository, 'getElectrochemPack').mockImplementation(async (_, id) => id === pack.id ? pack : second)
  render(<ElectrochemGame/>)
  fireEvent.change(await screen.findByRole('textbox'), { target: { value: '1,10' } })
  const group = screen.getByRole('group', { name: 'Gói bài điện hóa' })
  fireEvent.click(within(group).getByRole('button', { name: second.title, pressed: false }))
  await screen.findByRole('heading', { name: second.cases[0].title })
  expect(within(group).getByRole('button', { pressed: true }).textContent).toBe(second.title)
  expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('')
  expect(screen.getAllByRole('combobox')).toHaveLength(4)
})

it('audits Olympic electrode choices, voltages and discharge products', () => {
  const advanced = olympiad as ElectrochemPack
  expect(advanced.standardPotentials).toEqual(pack.standardPotentials)
  expect(advanced.cases).toHaveLength(6)
  const pins = advanced.cases.filter(c => c.mode === 'galvani')
  expect(pins.map(c => [c.id, c.couples.map(p => p.id), c.targetAnodeId, c.targetCathodeId, c.targetVoltage])).toEqual([
    ['al-ag', ['zn', 'ag', 'al'], 'al', 'ag', 2.475],
    ['zn-fe', ['fe', 'zn'], 'zn', 'fe', 0.323],
    ['pb-ag', ['ni', 'pb', 'cu', 'ag'], 'ni', 'ag', 1.056],
  ])
  for (const c of pins) {
    expect(c.targetElectronDir).toBe('left_to_right')
    expect(c.saltBridge).toEqual({ cation: 'K⁺', anion: 'NO₃⁻' })
    const potentials = c.couples.map(p => p.e0)
    expect(c.targetVoltage).toBeCloseTo(Math.max(...potentials) - Math.min(...potentials), 3)
  }
  const baths = advanced.cases.filter(c => c.mode === 'electrolysis')
  expect(baths.map(c => [c.id, c.electrodeType, c.productQuestion.correctIndex])).toEqual([
    ['cucl2-inert', 'inert', 1],
    ['cuso4-nacl-mix', 'inert', 0],
    ['copper-plating', 'active_cu', 2],
  ])
  for (const c of baths) {
    const first = c.electrodeType === 'active_cu' ? '\\ce{Cu (anode tan)}' : '\\ce{Cl-}'
    expect(c.anodeOrder).toEqual([first, '\\ce{H2O}'])
    expect(c.cathodeOrder).toEqual(['\\ce{Cu^2+}', '\\ce{H2O}'])
  }
})

it('renders dynamic Ag (anode tan) and audits applied high-voltage & plating cells', async () => {
  const extra = applied as ElectrochemPack
  expect(extra.standardPotentials).toEqual(pack.standardPotentials)
  expect(extra.cases).toHaveLength(6)
  expect(extra.cases.filter(c => c.mode === 'galvani').map(c => [c.id, c.targetVoltage])).toEqual([
    ['mg-ag', 3.155],
    ['al-cu', 2.016],
    ['zn-pb', 0.637],
  ])
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    subject: 'chem', schemaVersion: 1, bossExams: [], impostorPacks: [], detectivePacks: [], electrochemPacks: [extra],
  })
  vi.spyOn(contentRepository, 'getElectrochemPack').mockResolvedValue(extra)
  render(<ElectrochemGame/>)
  fireEvent.click(await screen.findByText('Bình Điện Phân'))
  fireEvent.click(screen.getByText('Mạ bạc bằng anode bạc tan'))
  const agBtn = screen.getByText('Ag (anode tan)')
  expect(agBtn.closest('button')).toBeTruthy()
  fireEvent.click(agBtn)
  const rows = document.querySelectorAll<HTMLElement>('.ec-row')
  fireEvent.click(within(rows[1]).getAllByRole('button')[1])
  fireEvent.click(within(rows[1]).getAllByRole('button')[0])
  fireEvent.click(screen.getByText(/Ag bám ở cathode, Ag tan ở anode/))
  fireEvent.click(screen.getByText(/Kiểm tra ·/))
  await screen.findByText('Kỷ lục · 100 điểm')
  expect(screen.getByText('Ag tan')).toBeTruthy()
  expect(screen.getByText('Ag bám')).toBeTruthy()
})
