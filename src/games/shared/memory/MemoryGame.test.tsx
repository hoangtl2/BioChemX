import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import manifest from '../../../../public/data/chem/manifest.json'
import pack from '../../../../public/data/chem/memory/chem12-cards.json'
import organicPack from '../../../../public/data/chem/memory/chem12-organic-cards.json'
import olympiadPack from '../../../../public/data/chem/memory/chem12-olympiad-cards.json'
import appliedPack from '../../../../public/data/chem/memory/chem12-applied-cards.json'
import type { MemoryPack, SubjectManifest } from '../../../domain/schemas'
import { contentRepository, progressStore } from '../../../services'
import { chem } from '../../../subjects/chem'
import MemoryGame, { scoreRound } from './MemoryGame'

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  localStorage.clear()
})

async function start(large = false) {
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue(manifest as SubjectManifest)
  vi.spyOn(contentRepository, 'getMemoryPack').mockImplementation(async (_sub, id) =>
    [pack, organicPack, olympiadPack, appliedPack].find(candidate => candidate.id === id) as MemoryPack)
  render(<MemoryGame subject={chem}/>)
  const deck = await screen.findByText(pack.decks[0].title)
  if (large) fireEvent.click(screen.getByText(/4 × 4/))
  vi.useFakeTimers()
  vi.spyOn(Math, 'random').mockReturnValue(.9999)
  fireEvent.click(deck)
  return screen.getAllByRole('button', { name: /^Thẻ / })
}

it('ships eleven complete decks across four packs with distinct answers', () => {
  expect(pack.decks).toHaveLength(3)
  expect(organicPack.decks).toHaveLength(2)
  expect(olympiadPack.decks).toHaveLength(3)
  expect(appliedPack.decks).toHaveLength(3)
  for (const deck of [...pack.decks, ...organicPack.decks, ...olympiadPack.decks, ...appliedPack.decks]) {
    expect(deck.pairs).toHaveLength(8)
    for (const side of ['left', 'right'] as const)
      expect(new Set(deck.pairs.map(pair => pair[side].text)).size).toBe(8)
  }
})

it('rewards speed and efficient moves', () => {
  expect(scoreRound(0, 6, 0, 0, 60)).toBe(0)
  expect(scoreRound(6, 6, 6, 60, 60)).toBe(100)
  expect(scoreRound(6, 6, 12, 30, 60)).toBe(50)
})

it('locks mismatches, resets streak and records partial progress at timeout', async () => {
  const cards = await start(true)
  expect(cards).toHaveLength(16)
  fireEvent.click(cards[0])
  fireEvent.click(cards[1])
  expect(screen.getByText('Chuỗi 1')).toBeTruthy()
  expect(screen.getByText(pack.decks[0].pairs[0].fact)).toBeTruthy()
  expect(cards[1].querySelector('i')?.style.backgroundColor).toBe('rgb(88, 182, 236)')
  fireEvent.click(cards[2])
  fireEvent.click(cards[4])
  expect(screen.getByText('Chuỗi 0')).toBeTruthy()
  expect(cards[3].hasAttribute('disabled')).toBe(true)
  act(() => vi.advanceTimersByTime(900))
  expect(cards[3].hasAttribute('disabled')).toBe(false)
  expect(cards[2].getAttribute('aria-pressed')).toBe('false')
  act(() => vi.advanceTimersByTime(89000))
  expect(screen.getByText('1 giây')).toBeTruthy()
  act(() => vi.advanceTimersByTime(100))
  expect(screen.getByText('Hết giờ!')).toBeTruthy()
  expect((await progressStore.getSnapshot('chem')).memoryBest).toEqual({ '["chem12-cards","colors"]': 4 })
})

it('saves a perfect short round and displays the best on return', async () => {
  const cards = await start()
  expect(cards).toHaveLength(12)
  expect(screen.getByText('60 giây')).toBeTruthy()
  for (const card of cards) fireEvent.click(card)
  expect(screen.getByText('100/100 điểm')).toBeTruthy()
  expect((await progressStore.getSnapshot('chem')).streak).toBe(1)
  await act(async () => { fireEvent.click(screen.getByText('Chơi tiếp')) })
  expect(screen.getByText('Kỷ lục 100/100')).toBeTruthy()
})
