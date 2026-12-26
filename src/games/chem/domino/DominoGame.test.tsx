import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import katex from 'katex'
import 'katex/contrib/mhchem'
import pack from '../../../../public/data/chem/domino/chem12-chains.json'
import appliedPack from '../../../../public/data/chem/domino/chem12-applied-chains.json'
import { parseHash } from '../../../app/router'
import { contentRepository, progressStore } from '../../../services'
import { chem } from '../../../subjects/chem'
import DominoGame from './DominoGame'

afterEach(() => {
  localStorage.clear()
  vi.restoreAllMocks()
})

it('routes only registered games and checks all six pipelines and formulas', () => {
  expect(parseHash('#/chem/domino').page).toBe('domino')
  expect(parseHash('#/chem/memory').page).toBe('memory')
  expect(parseHash('#/chem/electrochem').page).toBe('electrochem')
  expect(parseHash('#/chem/equilibrium').page).toBe('equilibrium')
  for (const path of ['bio/domino','chem/domino/x','chem/memory/x','bio/memory','bio/electrochem','chem/electrochem/x','bio/equilibrium','chem/equilibrium/x']) {
    expect(parseHash('#/'+path).page).toBe('home')
  }
  expect(pack.chains).toHaveLength(6)
  for (const chain of pack.chains) {
    expect([4,5]).toContain(chain.steps.length)
    for (const [i, step] of chain.steps.entries()) {
      expect(step.fromSpecies).toBe(i ? chain.steps[i-1].toSpecies : chain.startSpecies)
      expect(chain.cards.find(c => c.id === step.correctCardId)?.isTrap).toBe(false)
      expect(step.trapIds.length).toBeGreaterThan(0)
    }
    expect(chain.steps.at(-1)?.toSpecies).toBe(chain.targetSpecies)
    for (const [,formula] of JSON.stringify(chain).matchAll(/ce\{([^}]+)\}/g)) {
      katex.renderToString('\\ce{'+formula+'}', { throwOnError: true })
    }
  }
})

it('preserves v1 records and isolates best scores by game, subject and item', async () => {
  const old = { bossesCleared: 2, correctAnswers: 11, bossBest: 9, detectiveBest: { a: 12 },
    impostorBest: { b: 16 }, lastStudyDay: null, streak: 0 }
  localStorage.setItem('biochemx:v1:chem:progress', JSON.stringify(old))
  expect(await progressStore.getSnapshot('chem')).toEqual({ ...old, dominoBest: {}, memoryBest: {}, electrochemBest: {}, equilibriumBest: {} })
  for (const value of [72,34]) await progressStore.recordGameBest('chem','domino','p','i',value)
  await progressStore.recordGameBest('chem','memory','p','i',90)
  expect(await progressStore.getSnapshot('chem')).toMatchObject({ ...old, dominoBest: { '["p","i"]': 72 }, memoryBest: { '["p","i"]': 90 } })
  expect((await progressStore.getSnapshot('bio')).dominoBest).toEqual({})
})

const chain = pack.chains[0]
async function start(speed = false) {
  vi.spyOn(contentRepository,'getManifest').mockResolvedValue({
    subject: 'chem', schemaVersion: 1, bossExams: [], detectivePacks: [], impostorPacks: [], dominoPacks: [pack],
  })
  vi.spyOn(contentRepository,'getDominoPack').mockResolvedValue({ ...pack, subject: 'chem', schemaVersion: 1 })
  render(<DominoGame subject={chem}/>)
  const button = await screen.findByText(chain.title)
  if (speed) fireEvent.click(screen.getByText('Speedrun bấm giờ'))
  fireEvent.click(button)
}

function choose(id: string) {
  const card = document.querySelector(`button[data-card="${id}"]`)!
  fireEvent.click(card)
}

it('rolls back one link, explains the trap and stops at zero hearts', async () => {
  await start()
  choose(chain.steps[0].correctCardId)
  choose(chain.steps[1].trapIds[0])
  expect(screen.getByText(/gluconic acid/)).toBeTruthy()
  expect(screen.getByText(/Mắt xích 1/)).toBeTruthy()
  choose(chain.steps[0].trapIds[0])
  expect(screen.getByText('1 tim')).toBeTruthy()
  choose(chain.steps[0].trapIds[1])
  expect(screen.getByText('Đã hết tim')).toBeTruthy()
  expect((await progressStore.getSnapshot('chem')).dominoBest).toEqual({})
})

it('times a speedrun beyond three mistakes and records the result and study day', async () => {
  const clock = vi.spyOn(Date,'now').mockReturnValue(10000)
  await start(true)
  for (let i=0; i<3; i++) choose(chain.steps[0].trapIds[0])
  clock.mockReturnValue(17000)
  for (const step of chain.steps) choose(step.correctCardId)
  expect(screen.getByText(/48 điểm · 7 giây/)).toBeTruthy()
  await waitFor(async () => expect((await progressStore.getSnapshot('chem')).streak).toBe(1))
  fireEvent.click(screen.getByText('Về danh sách chuỗi'))
  expect(await screen.findByText('Kỷ lục · 48 điểm')).toBeTruthy()
})

it('selects a reagent by tray position and returns to the chain list with Escape', async () => {
  await start()
  const cards = Array.from(document.querySelectorAll('button[data-card]'))
  const index = cards.findIndex(card => card.getAttribute('data-card') === chain.steps[0].correctCardId)
  const key = String(index + 1)
  fireEvent.keyDown(window, { key, ctrlKey: true })
  expect(screen.getByText(/Mắt xích 1/)).toBeTruthy()
  fireEvent.keyDown(window, { key })
  expect(screen.getByText(/Mắt xích 2/)).toBeTruthy()
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(await screen.findByRole('combobox', { name: 'Gói phản ứng' })).toBeTruthy()
  expect(screen.getByText(chain.title)).toBeTruthy()
})

it('retries a failed chain pack without reloading the manifest', async () => {
  const manifest = vi.spyOn(contentRepository, 'getManifest').mockResolvedValue({
    subject: 'chem', schemaVersion: 1, bossExams: [], detectivePacks: [], impostorPacks: [], dominoPacks: [pack],
  })
  vi.spyOn(contentRepository, 'getDominoPack').mockRejectedValueOnce(new Error())
    .mockResolvedValue({ ...pack, subject: 'chem', schemaVersion: 1 })
  render(<DominoGame subject={chem}/>)
  fireEvent.click(await screen.findByRole('button', { name: 'Thử lại' }))
  expect(await screen.findByText(chain.title)).toBeTruthy()
  expect(manifest).toHaveBeenCalledTimes(1)
})

it('audits all five applied pharma, polymer and copper complex chains', () => {
  expect(appliedPack.chains).toHaveLength(5)
  for (const item of appliedPack.chains) {
    expect(item.steps).toHaveLength(4)
    for (const [i, step] of item.steps.entries()) {
      expect(step.fromSpecies).toBe(i ? item.steps[i - 1].toSpecies : item.startSpecies)
      expect(item.cards.find(c => c.id === step.correctCardId)?.isTrap).toBe(false)
      expect(step.trapIds).toHaveLength(2)
    }
    expect(item.steps.at(-1)?.toSpecies).toBe(item.targetSpecies)
    for (const [, formula] of JSON.stringify(item).matchAll(/ce\{([^}]+)\}/g)) {
      katex.renderToString('\\ce{' + formula + '}', { throwOnError: true })
    }
  }
})
