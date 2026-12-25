export type SubjectId = 'chem' | 'bio'
export type GameId = 'boss' | 'detective' | 'impostor' | 'domino' | 'memory' | 'electrochem' | 'equilibrium'
export interface SubjectInfo {
  id: SubjectId
  name: string
  shortLabel: string
  status: 'active' | 'coming_soon'
}
export interface GameEntry {
  id: GameId
  title: string
  label: string
  description: string
}

export interface SubjectConfig extends SubjectInfo {
  accentToken: `--subject-${SubjectId}`
  referenceSheet: { title: string; constants: string[]; notes: string[] }
  games: GameEntry[]
}
