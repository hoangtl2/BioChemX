import type { ContentRepository, Manifest, Pack } from './types'
import type { SubjectInfo } from '../subjects/types'

const cache = new Map<string, Promise<unknown>>()

function load<T>(path: string, valid: (value: T) => boolean): Promise<T> {
  const cached = cache.get(path)
  if (cached) return cached as Promise<T>
  const request = fetch(`./data/${path}.json`).then(async response => {
    if (!response.ok) throw new Error(String(response.status))
    const data = await response.json()
    if (data?.schemaVersion !== 1 || !valid(data)) throw new Error('Sai cấu trúc')
    return data as T
  }).catch(cause => {
    cache.delete(path)
    throw new Error(`Không thể tải dữ liệu ${path}. Hãy kiểm tra kết nối và thử lại.`, { cause })
  })
  cache.set(path, request)
  return request
}

function pack<T extends Pack>(subject: string, folder: string, id: string) {
  if (!/^[\w-]+$/.test(id)) return Promise.reject(new Error('Mã gói không hợp lệ.'))
  return load<T>(`${subject}/${folder}/${id}`, p => p.subject === subject && p.id === id)
}

export const staticContentRepo: ContentRepository = {
  async getSubjects() {
    return (await load<{ subjects: SubjectInfo[] }>('subjects', data => Array.isArray(data.subjects))).subjects
  },
  getManifest: id => load<Manifest>(`${id}/manifest`, m => m.subject === id &&
    [m.bossExams, m.detectivePacks, m.impostorPacks,
      ...[m.dominoPacks, m.memoryPacks, m.electrochemPacks, m.equilibriumPacks].filter(list => list !== undefined)].every(list =>
      Array.isArray(list) && list.every(e => typeof e?.id === 'string' && typeof e.title === 'string'))),
  getEquilibriumPack: (s, id) => pack(s, 'equilibrium', id),
  getElectrochemPack: (s, id) => pack(s, 'electrochem', id),
  getMemoryPack: (s, id) => pack(s, 'memory', id),
  getDominoPack: (s, id) => pack(s, 'domino', id),
  getBossExam: (s, id) => pack(s, 'boss-exams', id),
  getDetectivePack: (s, id) => pack(s, 'detective', id),
  getImpostorPack: (s, id) => pack(s, 'impostor', id),
}
