export const DETECTIVE_COSTS = {
  initialBudget: 100, ir: 10, ms: 15, reagent: 15, extraHint: 20, wrongGuess: 15,
} as const

export function deductDetectivePoints(budget: number, cost: number) {
  return Math.max(0, budget - cost)
}

export function calculateDetectiveRank(remainingPoints: number) {
  return remainingPoints >= 70 ? 'S' : remainingPoints >= 50 ? 'A' : remainingPoints >= 25 ? 'B' : 'C'
}
