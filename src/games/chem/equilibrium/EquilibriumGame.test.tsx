import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import katex from 'katex'
import data from '../../../../public/data/chem/equilibrium/chem12-lechatelier.json'
import olympiad from '../../../../public/data/chem/equilibrium/chem12-olympiad-lechatelier.json'
import applied from '../../../../public/data/chem/equilibrium/chem12-applied-lechatelier.json'
import type { EquilibriumPack } from '../../../domain/schemas'
import { contentRepository, progressStore } from '../../../services'
import EquilibriumGame from './EquilibriumGame'

const pack = data as EquilibriumPack
afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

it('checks thermochemistry, formulas and every shift in order', () => {
  expect(pack.systems.map(s => [s.deltaNGas, s.enthalpyType, s.deltaH.match(/[+-]\d+/)?.[0],
    s.turns.map(t => t.direction[0]).join('')])).toEqual([
    [-2, 'exothermic', '-92', 'bffbffbfnnnf'],
    [1, 'endothermic', '+178', 'fbbfnnnfbfnn'],
    [0, 'endothermic', '+180', 'fbnnffbfnnnf'],
    [-1, 'exothermic', '-198', 'bffbnfbfbbnb'],
    [1, 'endothermic', '+57', 'fbbfbffbnfnf'],
  ])
  for (const s of pack.systems) {
    katex.renderToString(s.equation)
    katex.renderToString(s.deltaH)
    expect(s.turns).toHaveLength(12)
  }
})

async function start(slow = false) {
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    schemaVersion: 1, subject: 'chem', detectivePacks: [], impostorPacks: [], bossExams: [], equilibriumPacks: [pack],
  })
  vi.spyOn(contentRepository, 'getEquilibriumPack').mockResolvedValue(pack)
  render(<EquilibriumGame/>)
  const system = await screen.findByText(pack.systems[0].title)
  vi.useFakeTimers()
  if (slow) fireEvent.click(screen.getByRole('switch'))
  fireEvent.click(system)
}

it('charges once per timeout, pauses for review and stops after three errors', async () => {
  await start()
  act(() => vi.advanceTimersByTime(5999))
  expect(screen.getByRole('progressbar')).toBeTruthy()
  act(() => vi.advanceTimersByTime(60001))
  expect(screen.getByLabelText('Còn 2 mạng')).toBeTruthy()
  expect(screen.getByText(pack.systems[0].turns[0].explanation)).toBeTruthy()
  fireEvent.keyDown(document.activeElement!, { key: 'Enter' })
  expect(screen.getByText('Lượt 2/12')).toBeTruthy()
  for (let i = 0; i < 2; i++) {
    fireEvent.click(screen.getByText('Không đổi (=)'))
    fireEvent.click(screen.getByText('Tiếp tục'))
  }
  expect(screen.getByText('Lò mất ổn định')).toBeTruthy()
  expect((await progressStore.getSnapshot('chem')).equilibriumBest).toEqual({})
})

it('supports untimed keyboard play, final-turn review and persistent best scores', async () => {
  await start(true)
  act(() => vi.advanceTimersByTime(60000))
  expect(screen.queryByRole('progressbar')).toBeNull()
  const keys = { forward: 'ArrowRight', backward: '1', none: 'ArrowDown' }
  for (const t of pack.systems[0].turns.slice(0, 11)) fireEvent.keyDown(window, { key: keys[t.direction] })
  expect(screen.getByText('Chuỗi đúng · 11')).toBeTruthy()
  await act(async () => { fireEvent.keyDown(window, { key: '2' }) })
  fireEvent.click(screen.getByText('Tiếp tục'))
  expect(screen.getByText(/92\/100 điểm/)).toBeTruthy()
  fireEvent.click(screen.getByText('Chọn hệ khác'))
  expect(screen.getByText('Kỷ lục · 92/100')).toBeTruthy()
  expect((await progressStore.getSnapshot('chem')).streak).toBe(1)
})

it('leaves the active reactor when switching packs', async () => {
  const second = { ...pack, id: 'second', title: 'Cân bằng nâng cao',
    systems: [{ ...pack.systems[0], title: 'Hệ nâng cao' }] }
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    subject: 'chem', schemaVersion: 1, bossExams: [], impostorPacks: [], detectivePacks: [], equilibriumPacks: [pack, second],
  })
  vi.spyOn(contentRepository, 'getEquilibriumPack').mockImplementation(async (_, id) => id === pack.id ? pack : second)
  render(<EquilibriumGame/>)
  fireEvent.click(await screen.findByText(pack.systems[0].title))
  expect(screen.getByRole('progressbar')).toBeTruthy()
  fireEvent.click(screen.getByRole('button', { name: second.title, pressed: false }))
  await screen.findByText(second.systems[0].title)
  expect(screen.getByRole('button', { name: second.title, pressed: true })).toBeTruthy()
  expect(screen.queryByRole('progressbar')).toBeNull()
  expect(screen.getByRole('switch')).toBeTruthy()
})

it('audits all 36 Olympic shifts and renders each reaction and enthalpy', () => {
  const advanced = olympiad as EquilibriumPack
  expect(advanced.systems.map(s => [s.id, s.deltaNGas, s.enthalpyType, s.deltaH,
    s.turns.map(t => t.direction[0]).join('')])).toEqual([
    ['methanol', -2, 'exothermic', '\\Delta_r H^\\circ = -91\\text{ kJ}', 'bffbnfnfbbfb'],
    ['water-gas-shift', 0, 'exothermic', '\\Delta_r H^\\circ = -41\\text{ kJ}', 'bfnnnnffbbfb'],
    ['cobalt-complex', 0, 'endothermic', '\\Delta_r H^\\circ > 0', 'fbffbbfnnffb'],
  ])
  for (const s of advanced.systems) {
    expect(s.timePerTurnSec).toBe(6)
    expect(s.lives).toBe(3)
    expect(s.turns).toHaveLength(12)
    expect(s.equation).toMatch(/^\\ce\{.+<=>.+\}$/)
    katex.renderToString(s.equation)
    katex.renderToString(s.deltaH)
  }
})

it('audits all 36 applied shifts and shows pH/concentration gauge label with dichromate glow', async () => {
  const extra = applied as EquilibriumPack
  expect(extra.systems.map(s => [s.id, s.deltaNGas, s.enthalpyType, s.turns.map(t => t.direction[0]).join('')])).toEqual([
    ['chromate-dichromate', 0, 'exothermic', 'fbbbfbfnnnbf'],
    ['steam-reforming', 2, 'endothermic', 'fbbfffnnfbfb'],
    ['esterification', 0, 'exothermic', 'fnffbbnbffbb'],
  ])
  for (const s of extra.systems) {
    expect(s.turns).toHaveLength(12)
    katex.renderToString(s.equation)
    katex.renderToString(s.deltaH)
  }
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    schemaVersion: 1, subject: 'chem', detectivePacks: [], impostorPacks: [], bossExams: [], equilibriumPacks: [extra],
  })
  vi.spyOn(contentRepository, 'getEquilibriumPack').mockResolvedValue(extra)
  render(<EquilibriumGame/>)
  fireEvent.click(await screen.findByText(extra.systems[0].title))
  expect(screen.getByText('pH / Nồng độ')).toBeTruthy()
  fireEvent.click(screen.getByText('Thuận (→)'))
  expect(document.querySelector('.eq-reactor')?.getAttribute('data-tint')).toBe('dichromate')
})
