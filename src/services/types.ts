import type {
  BossExam, EquilibriumPack, ElectrochemPack, MemoryPack, DominoPack, DetectivePack, ImpostorPack, SubjectManifest as Manifest, ProgressSnapshot as Snapshot,
} from '../domain/schemas'
export type { Manifest, Snapshot }
export type { PackEntry } from '../domain/schemas'
export type Pack = BossExam | DetectivePack | ImpostorPack | DominoPack | MemoryPack | ElectrochemPack | EquilibriumPack
import type { GameId, SubjectId, SubjectInfo } from '../subjects/types'

export interface ContentRepository {
  getSubjects(): Promise<SubjectInfo[]>
  getManifest(subjectId: SubjectId): Promise<Manifest>
  getEquilibriumPack(subjectId: SubjectId, packId: string): Promise<EquilibriumPack>
  getElectrochemPack(subjectId: SubjectId, packId: string): Promise<ElectrochemPack>
  getMemoryPack(subjectId: SubjectId, packId: string): Promise<MemoryPack>
  getDominoPack(subjectId: SubjectId, packId: string): Promise<DominoPack>
  getBossExam(subjectId: SubjectId, examId: string): Promise<BossExam>
  getDetectivePack(subjectId: SubjectId, packId: string): Promise<DetectivePack>
  getImpostorPack(subjectId: SubjectId, packId: string): Promise<ImpostorPack>
}
export interface BossSummary { bossesCleared: number; correctAnswers: number; score: number }
export type Checkpoint = Record<string, unknown>
export interface ProgressStore {
  getSnapshot(subjectId: SubjectId): Promise<Snapshot>
  recordBossRun(subjectId: SubjectId, summary: BossSummary): Promise<void>
  saveBossCheckpoint(subjectId: SubjectId, examId: string, checkpoint: Checkpoint): Promise<void>
  getBossCheckpoint(subjectId: SubjectId, examId: string): Promise<Checkpoint | null>
  clearBossCheckpoint(subjectId: SubjectId, examId: string): Promise<void>
  recordDetectiveBest(subjectId: SubjectId, packId: string, caseId: string, score: number): Promise<void>
  recordImpostorBest(subjectId: SubjectId, packId: string, caseId: string, score: number): Promise<void>
  recordGameBest(subjectId: SubjectId, game: Exclude<GameId, 'boss'>, packId: string, itemId: string, score: number): Promise<void>
  touchStudyDay(subjectId: SubjectId): Promise<void>
}
