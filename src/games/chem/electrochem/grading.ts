import type { ElectrochemPack } from '../../../domain/schemas'

export type Item = ElectrochemPack['cases'][number]
export interface Answer {
  anode: string
  cathode: string
  electrons: string
  ions: string
  voltage: string
  anodeOrder: string[]
  cathodeOrder: string[]
  product: number
}
export const blank: Answer = {
  anode: '', cathode: '', electrons: '', ions: '', voltage: '',
  anodeOrder: [], cathodeOrder: [], product: -1,
}
export const points = (mistakes: number) => Math.max(40, 100 - mistakes * 15)
export const volts = (v: number) => v.toFixed(3).replace('.', ',')

export function errors(item: Item, answer: Answer) {
  const issues: string[] = []
  if (item.mode === 'galvani') {
    if (answer.anode !== item.targetAnodeId) issues.push('anode')
    if (answer.cathode !== item.targetCathodeId) issues.push('cathode')
    if (answer.electrons !== 'anode_to_cathode') issues.push('chiều electron')
    if (answer.ions !== 'to_cathode') issues.push('chiều cation')
    const value = answer.voltage.trim().replace(',', '.')
    const potential = (id: string) => item.couples.find(p => p.id === id)!.e0
    const emf = potential(item.targetCathodeId) - potential(item.targetAnodeId)
    if (!/^(?:\d+\.?\d*|\.\d+)$/.test(value) || Math.abs(Number(value) - emf) > .01 + 1e-12) issues.push('E°pin')
  } else {
    for (const side of ['anodeOrder','cathodeOrder'] as const) {
      if (answer[side].length !== item[side].length || item[side].some((x,i) => x !== answer[side][i]))
        issues.push(side === 'anodeOrder' ? 'thứ tự ở anode' : 'thứ tự ở cathode')
    }
    if (answer.product !== item.productQuestion.correctIndex) issues.push('câu hỏi sản phẩm')
  }
  return issues
}
