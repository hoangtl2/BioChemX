import { render, screen, fireEvent } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { parseHash } from './router'
import { progressStore, contentRepository } from '../services'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

it('keeps malformed and inactive routes out of game views', () => {
  for (const hash of ['#/', '#/bio', '#/chem/impostor/x', '#/chem/boss/..', '#/constructor']) {
    expect(parseHash(hash)).toMatchObject({ subject: { id: 'chem' }, page: 'home' })
  }
  expect(parseHash('#/chem/boss/test-01')).toMatchObject({ page: 'boss', examId: 'test-01' })
  expect(parseHash('#/chem/detective').page).toBe('detective')
  expect(parseHash('#/chem/impostor').page).toBe('impostor')
})

it('resets broken progress and isolates subjects and checkpoints', async () => {
  localStorage.setItem('biochemx:v1:chem:progress', '{')
  await progressStore.touchStudyDay('chem')
  await progressStore.touchStudyDay('chem')
  expect((await progressStore.getSnapshot('chem')).streak).toBe(1)
  expect((await progressStore.getSnapshot('bio')).streak).toBe(0)
  await progressStore.saveBossCheckpoint('bio', 'a', { index: 1 })
  expect(await progressStore.getBossCheckpoint('chem', 'a')).toBeNull()
  await progressStore.clearBossCheckpoint('bio', 'a')
  expect(await progressStore.getBossCheckpoint('bio', 'a')).toBeNull()
})

it('retries failed reads, caches the manifest and links saved exams', async () => {
  const request = vi.fn().mockRejectedValueOnce(new Error()).mockResolvedValue({
    ok: true, json: async () => ({
      schemaVersion: 1, subject: 'chem', bossExams: [{ id: 'a', title: 'Đề A' }],
      detectivePacks: [], impostorPacks: [],
    }),
  })
  vi.stubGlobal('fetch', request)
  await expect(contentRepository.getManifest('chem')).rejects.toThrow('Không thể tải')
  await progressStore.saveBossCheckpoint('chem', 'a', { index: 2 })
  render(<App/>)
  expect((await screen.findByText(/Tiếp tục đề/)).getAttribute('href')).toBe('#/chem/boss/a')
  await contentRepository.getManifest('chem')
  expect(request).toHaveBeenCalledTimes(2)
  fireEvent.click(screen.getByText('Bàn Sứ'))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('biochemx:v1:ui:theme')).toBe('dark')
})
