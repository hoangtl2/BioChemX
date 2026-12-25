export type SubjectId = 'chem' | 'bio'
export type GameId = 'boss' | 'detective' | 'impostor'
export interface SubjectInfo {
  id: SubjectId
  name: string
  shortLabel: string
  status: 'active' | 'coming_soon'
}
export interface SubjectConfig extends SubjectInfo {
  accentToken: `--subject-${SubjectId}`
  referenceSheet: { title: string; constants: string[]; notes: string[] }
  games: { id: GameId; title: string; label: string; description: string }[]
}
