import type { SubjectId } from '../subjects/types'
import type { ProgressStore, Snapshot } from './types'

const progress = (id: SubjectId) => `biochemx:v1:${id}:progress`
const checkpoint = (id: SubjectId, exam: string) => `biochemx:v1:${id}:checkpoint:${exam}`
const memory = new Map<string, string | null>()

function write(key: string, value: object | null) {
  const json = value === null ? null : JSON.stringify(value)
  try {
    if (json === null) localStorage.removeItem(key)
    else localStorage.setItem(key, json)
    memory.delete(key)
  } catch {
    memory.set(key, json)
  }
}

function read(key: string): Record<string, unknown> | null {
  try {
    const json = memory.has(key) ? memory.get(key) : localStorage.getItem(key)
    if (json == null) return null
    const value = JSON.parse(json)
    if (isObject(value)) return value
  } catch { /* Malformed or unavailable storage. */ }
  write(key, null)
  return null
}

function isObject(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === 'object' && !Array.isArray(value)
}
const score = (value: unknown) => typeof value === 'number' && Number.isFinite(value) && value >= 0
const scores = (value: unknown) => isObject(value) && Object.values(value).every(score)

// Local calendar days, independent of daylight saving time.
function today() {
  const now = new Date()
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
}

const extraScores = () => ({ dominoBest: {}, memoryBest: {}, electrochemBest: {}, equilibriumBest: {} })

function snapshot(id: SubjectId): Snapshot {
  const data = read(progress(id))
  if (data && [data.bossesCleared, data.correctAnswers, data.bossBest, data.streak].every(score)
    && scores(data.detectiveBest) && scores(data.impostorBest)
    && (data.lastStudyDay === null || Number.isInteger(data.lastStudyDay))) {
    const result = data as unknown as Snapshot
    for (const key of Object.keys(extraScores())) {
      if (!scores(data[key])) data[key] = {}
    }
    if (result.lastStudyDay === null || today() - result.lastStudyDay > 1) result.streak = 0
    return result
  }
  if (data) write(progress(id), null)
  return { ...extraScores(), bossesCleared: 0, correctAnswers: 0, bossBest: 0, detectiveBest: {}, impostorBest: {}, streak: 0, lastStudyDay: null }
}

function best(game: `${Parameters<ProgressStore['recordGameBest']>[1]}Best`): ProgressStore['recordDetectiveBest'] {
  return async (id, pack, caseId, points) => {
    if (!score(points)) return
    const current = snapshot(id)
    const key = JSON.stringify([pack, caseId])
    current[game][key] = Math.max(current[game][key] ?? 0, points)
    write(progress(id), current)
  }
}

export const localProgressStore: ProgressStore = {
  async getSnapshot(id) { return snapshot(id) },
  async recordBossRun(id, run) {
    const current = snapshot(id)
    current.bossesCleared += run.bossesCleared
    current.correctAnswers += run.correctAnswers
    current.bossBest = Math.max(current.bossBest, run.score)
    write(progress(id), current)
  },
  async saveBossCheckpoint(id, exam, state) { write(checkpoint(id, exam), state) },
  async getBossCheckpoint(id, exam) { return read(checkpoint(id, exam)) },
  async clearBossCheckpoint(id, exam) { write(checkpoint(id, exam), null) },
  recordGameBest: (id, game, pack, item, points) => best(`${game}Best`)(id, pack, item, points),
  recordDetectiveBest: best('detectiveBest'),
  recordImpostorBest: best('impostorBest'),
  async touchStudyDay(id) {
    const current = snapshot(id)
    const day = today()
    if (current.lastStudyDay === day) return
    current.streak = current.lastStudyDay === day - 1 ? current.streak + 1 : 1
    current.lastStudyDay = day
    write(progress(id), current)
  },
}
