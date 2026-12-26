import type { SubjectId } from '../../subjects/types'

// Pack IDs double as filenames within each game's directory.
export interface PackEntry { id: string; title: string; itemCount?: number }
export interface SubjectManifest {
  schemaVersion: 1
  subject: SubjectId
  bossExams: PackEntry[]
  detectivePacks: PackEntry[]
  impostorPacks: PackEntry[]
  dominoPacks?: PackEntry[]
  memoryPacks?: PackEntry[]
  electrochemPacks?: PackEntry[]
  equilibriumPacks?: PackEntry[]
}

export interface ProgressSnapshot {
  bossesCleared: number
  correctAnswers: number
  bossBest: number
  detectiveBest: Record<string, number>
  impostorBest: Record<string, number>
  dominoBest: Record<string, number>
  memoryBest: Record<string, number>
  electrochemBest: Record<string, number>
  equilibriumBest: Record<string, number>
  streak: number
  lastStudyDay: number | null
}

interface PackBase extends PackEntry {
  schemaVersion: 1
  subject: SubjectId
  topicTags: string[]
  updatedAt: string
}

export interface BossScoringConfig {
  part1: number
  part2: number
  part2Curve: [number, number, number, number]
  part3: number
}

export interface BossExamMeta {
  referenceTitle: string
  atomicMasses: string
  notes: string[]
}

export interface BossPhase {
  id: string
  name: string
  theme: string
  subtitle: string
  questionIds: string[]
}

export interface SubStatement {
  label: string
  text: string
}

export interface TrueFalseStatement extends SubStatement {
  label: 'a' | 'b' | 'c' | 'd'
  isTrue: boolean
}

export interface BossQuestionBase {
  id: string
  numberLabel: string
  part: 1 | 2 | 3
  prompt: string
  images?: string[]
  trapHint?: string
  firstStepHint?: string
  explanation: string
}

export interface McqQuestion extends BossQuestionBase {
  type: 'mcq'
  part: 1
  subStatements?: SubStatement[]
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
}

export interface TrueFalseQuestion extends BossQuestionBase {
  type: 'true_false'
  part: 2
  statements: [TrueFalseStatement, TrueFalseStatement, TrueFalseStatement, TrueFalseStatement]
}

export interface ShortAnswerQuestion extends BossQuestionBase {
  type: 'short_answer'
  part: 3
  subStatements?: SubStatement[]
  shortAnswerMode: 'numeric' | 'statement_list'
  acceptedAnswers: string[]
  numericTolerance?: number
  unit?: string
  formatHint?: string
}

export type BossQuestion = McqQuestion | TrueFalseQuestion | ShortAnswerQuestion

export interface BossExam extends PackBase {
  subtitle?: string
  durationMinutes: number
  examMeta: BossExamMeta
  scoring: BossScoringConfig
  bosses: BossPhase[]
  questions: BossQuestion[]
}

export interface IrPeak {
  wavenumber: number
  bond: string
  intensity: 'mạnh' | 'trung bình' | 'rộng' | 'nhọn'
}

export interface MsData {
  molarMass: number
  fragments?: { mz: number; intensity: number; note?: string }[]
}

export interface ReagentOutcome {
  phenomenon: string
  visualEffect: 'precipitate' | 'gas' | 'mirror' | 'color_change' | 'dissolve' | 'none'
  colorHex?: string
}

interface Chemical {
  id: string
  label: string
  formula: string
}

export interface DetectiveCase {
  id: string
  codeName: string
  formula: string
  name: string
  category: string
  irPeaks: IrPeak[]
  irImage?: string
  msData: MsData
  reagents: Record<string, ReagentOutcome>
  extraHint: string
  candidateChoices: Chemical[]
  correctChoiceId: string
  optimalPathNote: string
}

export interface DetectivePack extends PackBase {
  description?: string
  reagentCatalog: Chemical[]
  cases: DetectiveCase[]
}

export interface ImpostorStep {
  id: string
  label: string
  text: string
  isImpostor: boolean
  fixOptions?: string[]
  correctFixIndex?: number
  errorReason?: string
  correctStatement?: string
}

export interface ImpostorCase {
  id: string
  title: string
  topic: string
  problemPrompt: string
  images?: string[]
  timeLimitSec: number
  steps: ImpostorStep[]
  takeaway: string
}

export interface ImpostorPack extends PackBase {
  description?: string
  cases: ImpostorCase[]
}

export interface DominoCard extends Chemical {
  isTrap: boolean
  trapSideProduct?: string
}

export interface DominoStep {
  fromSpecies: string
  toSpecies: string
  correctCardId: string
  explanation: string
  trapIds?: string[]
}

export interface DominoChain extends PackEntry {
  startSpecies: string
  targetSpecies: string
  steps: DominoStep[]
  cards: DominoCard[]
}

export interface DominoPack extends PackBase {
  chains: DominoChain[]
}

interface MemoryFace { text: string; subtext?: string }
export interface MemoryPair {
  id: string
  left: MemoryFace
  right: MemoryFace & { colorHex?: string }
  fact: string
}
export interface MemoryDeck extends PackEntry {
  topic: string
  timeLimitSec: 60 | 90
  pairs: MemoryPair[]
}
export interface MemoryPack extends PackBase {
  decks: MemoryDeck[]
}

export interface StandardPotentialEntry { couple: string; e0: number }
interface CellCase extends PackEntry { prompt: string; explanation: string }
export interface GalvaniCase extends CellCase {
  mode: 'galvani'
  couples: (StandardPotentialEntry & { id: string; metal: string })[]
  saltBridge: { cation: string; anion: string }
  targetAnodeId: string
  targetCathodeId: string
  targetElectronDir: 'left_to_right' | 'right_to_left'
  targetVoltage: number
}
export interface ElectrolysisCase extends CellCase {
  mode: 'electrolysis'
  electrolyte: string
  electrodeType: 'inert' | 'active_cu' | 'active_ag'
  cathodeCandidates: string[]
  cathodeOrder: string[]
  anodeCandidates: string[]
  anodeOrder: string[]
  productQuestion: { prompt: string; options: string[]; correctIndex: number }
}
export interface ElectrochemPack extends PackBase {
  standardPotentials: StandardPotentialEntry[]
  cases: (GalvaniCase | ElectrolysisCase)[]
}

export interface Perturbation {
  id: string
  stimulus: string
  direction: 'forward' | 'backward' | 'none'
  explanation: string
}

export interface EquilibriumSystem extends PackEntry {
  equation: string
  deltaH: string
  enthalpyType: 'exothermic' | 'endothermic'
  deltaNGas: number
  timePerTurnSec: 6
  lives: 3
  turns: Perturbation[] & { length: 12 }
}

export interface EquilibriumPack extends PackBase {
  systems: EquilibriumSystem[]
}
