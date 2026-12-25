import type { SubjectId, SubjectInfo } from '../subjects/types'

// Pack IDs double as filenames within each game's directory.
export interface PackEntry { id: string; title: string }
export interface Manifest {
  schemaVersion: 1
  subject: SubjectId
  bossExams: PackEntry[]
  detectivePacks: PackEntry[]
  impostorPacks: PackEntry[]
}
export interface Pack extends PackEntry {
  schemaVersion: 1
  subject: SubjectId
  topicTags: string[]
  updatedAt: string
  [field: string]: unknown
}
export interface ContentRepository {
  getSubjects(): Promise<SubjectInfo[]>
  getManifest(subjectId: SubjectId): Promise<Manifest>
  getBossExam(subjectId: SubjectId, examId: string): Promise<Pack>
  getDetectivePack(subjectId: SubjectId, packId: string): Promise<Pack>
  getImpostorPack(subjectId: SubjectId, packId: string): Promise<Pack>
}
export interface BossSummary { bossesCleared: number; correctAnswers: number; score: number }
export type Checkpoint = Record<string, unknown>
export interface Snapshot {
  bossesCleared: number
  correctAnswers: number
  bossBest: number
  detectiveBest: Record<string, number>
  impostorBest: Record<string, number>
  streak: number
  lastStudyDay: number | null
}
export interface ProgressStore {
  getSnapshot(subjectId: SubjectId): Promise<Snapshot>
  recordBossRun(subjectId: SubjectId, summary: BossSummary): Promise<void>
  saveBossCheckpoint(subjectId: SubjectId, examId: string, checkpoint: Checkpoint): Promise<void>
  getBossCheckpoint(subjectId: SubjectId, examId: string): Promise<Checkpoint | null>
  clearBossCheckpoint(subjectId: SubjectId, examId: string): Promise<void>
  recordDetectiveBest(subjectId: SubjectId, packId: string, caseId: string, score: number): Promise<void>
  recordImpostorBest(subjectId: SubjectId, packId: string, caseId: string, score: number): Promise<void>
  touchStudyDay(subjectId: SubjectId): Promise<void>
}
