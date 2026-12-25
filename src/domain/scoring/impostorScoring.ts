export const IMPOSTOR_RULES = {
  defaultTimeSec: 60, wrongStepPenaltySec: 5, maxStrikes: 3,
} as const

interface ImpostorRun {
  caughtCount: number
  totalImpostors: number
  remainingSec: number
  timeLimitSec: number
  strikes: number
  untimed: boolean
}

export function calculateImpostorScore({
  caughtCount, totalImpostors, remainingSec, timeLimitSec, strikes, untimed,
}: ImpostorRun) {
  if (totalImpostors <= 0) return 0
  const accuracy = Math.min(1, Math.max(0, caughtCount / totalImpostors))
  // Remaining time already includes clock penalties. Untimed practice gets full time credit.
  const time = untimed ? 1 : timeLimitSec > 0 ? Math.min(1, Math.max(0, remainingSec / timeLimitSec)) : 0
  const mistakes = Math.min(IMPOSTOR_RULES.maxStrikes, Math.max(0, strikes))
  return Math.max(0, Math.round(accuracy * (80 + 20 * time) - 5 * mistakes))
}
