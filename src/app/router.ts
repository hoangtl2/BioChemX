import { useSyncExternalStore } from 'react'
import { defaultSubject, subjects } from '../subjects'
import type { GameId, SubjectConfig, SubjectId } from '../subjects/types'

interface Route { subject: SubjectConfig; page: 'home' | GameId; examId?: string }

export function parseHash(hash: string): Route {
  const fallback: Route = { subject: defaultSubject, page: 'home' }
  const match = /^#\/([\w-]+)(?:\/(boss|detective|impostor)(?:\/([\w-]+))?)?\/?$/.exec(hash)
  if (!match || !Object.hasOwn(subjects, match[1])) return fallback
  const subject = subjects[match[1] as SubjectId]
  const [, , page, examId] = match
  if (subject.status !== 'active') return fallback
  const game = subject.games.find(g => g.id === page)
  if (!game || (examId && page !== 'boss')) return { subject, page: 'home' }
  return { subject, page: game.id, examId }
}

function subscribe(update: () => void) {
  window.addEventListener('hashchange', update)
  return () => window.removeEventListener('hashchange', update)
}

export function useRoute() {
  return parseHash(useSyncExternalStore(subscribe, () => window.location.hash))
}
