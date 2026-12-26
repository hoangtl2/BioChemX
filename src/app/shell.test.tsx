import manifest from '../../public/data/chem/manifest.json'
import type { SubjectManifest } from '../domain/schemas'
import { render, screen, fireEvent } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { App } from './App'
import { parseHash } from './router'
import { progressStore, contentRepository } from '../services'

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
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
      detectivePacks: [{ id: 'legacy', title: 'Gói cũ' }], impostorPacks: [],
    }),
  })
  vi.stubGlobal('fetch', request)
  await expect(contentRepository.getManifest('chem')).rejects.toThrow('Không thể tải')
  await progressStore.saveBossCheckpoint('chem', 'a', { index: 2 })
  render(<App/>)
  expect((await screen.findByText(/Tiếp tục đề/)).getAttribute('href')).toBe('#/chem/boss/a')
  await contentRepository.getManifest('chem')
  expect(request).toHaveBeenCalledTimes(2)
  expect(screen.getByText('1 gói bài')).toBeTruthy()
  fireEvent.click(screen.getByText('Bàn Sứ'))
  expect(document.documentElement.dataset.theme).toBe('dark')
  expect(localStorage.getItem('biochemx:v1:ui:theme')).toBe('dark')
})

it('shows item totals and exam counts from the manifest alone', async () => {
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue(manifest as SubjectManifest)
  const request = vi.fn()
  vi.stubGlobal('fetch', request)
  render(<App/>)
  const sum = (list?: Array<{ itemCount?: number }>) => (list ?? []).reduce((n, p) => n + (p.itemCount ?? 0), 0)
  const fullExams = manifest.bossExams.filter((e) => e.itemCount === 44 && !e.title.includes('44 câu')).length
  expect(await screen.findAllByText(/· 44 câu/)).toHaveLength(fullExams)
  for (const label of [
    `${sum(manifest.detectivePacks)} mẫu chất`,
    `${sum(manifest.impostorPacks)} hồ sơ`,
    `${sum(manifest.dominoPacks)} chuỗi`,
    `${sum(manifest.memoryPacks)} bộ thẻ`,
    `${sum(manifest.electrochemPacks)} bài tập`,
    `${sum(manifest.equilibriumPacks)} hệ cân bằng`,
  ]) {
    expect(screen.getByText(label)).toBeTruthy()
  }
  expect(request).not.toHaveBeenCalled()
})

it('persists both states of the header sound toggle', async () => {
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue(manifest as SubjectManifest)
  render(<App/>)
  await screen.findAllByText(/· 44 câu/)
  const key = 'biochemx:v1:ui:sfx'
  fireEvent.click(screen.getByRole('button', { name: 'Tắt âm thanh', pressed: true }))
  expect(localStorage.getItem(key)).toBe('off')
  fireEvent.click(screen.getByRole('button', { name: 'Bật âm thanh', pressed: false }))
  expect(localStorage.getItem(key)).toBe('on')
  expect(screen.getByRole('button', { name: 'Tắt âm thanh', pressed: true })).toBeTruthy()
})

it('counts distinct completed items in current packs and exposes progress', async () => {
  vi.spyOn(contentRepository, 'getManifest').mockResolvedValue(manifest as SubjectManifest)
  const [first, second] = manifest.detectivePacks
  await progressStore.recordDetectiveBest('chem', first.id, 'a', 10)
  await progressStore.recordDetectiveBest('chem', first.id, 'a:hard', 20)
  await progressStore.recordDetectiveBest('chem', second.id, 'a', 0)
  await progressStore.recordDetectiveBest('chem', 'removed', 'b', 10)
  const snapshot = await progressStore.getSnapshot('chem')
  snapshot.detectiveBest['{'] = 10
  vi.spyOn(progressStore, 'getSnapshot').mockResolvedValue(snapshot)
  render(<App/>)
  const total = manifest.detectivePacks.reduce((sum, pack) => sum + pack.itemCount, 0)
  const label = await screen.findByText(`Đã qua 2/${total} mẫu chất`)
  const bar = screen.getByRole('progressbar', { value: { now: 2 } })
  expect(label.contains(bar)).toBe(true)
  expect(bar.getAttribute('aria-valuemin')).toBe('0')
  expect(bar.getAttribute('aria-valuemax')).toBe(String(total))
  expect(bar.getAttribute('aria-valuenow')).toBe('2')
})
