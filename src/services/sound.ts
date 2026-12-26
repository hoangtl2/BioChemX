const key = 'biochemx:v1:ui:sfx'
let context: AudioContext | undefined
let muted = false
try {
  muted = localStorage.getItem(key) === 'off'
} catch {
  /* Storage may be blocked. */
}

const listeners = new Set<() => void>()

export function subscribeSound(cb: () => void) {
  listeners.add(cb)
  return () => { listeners.delete(cb) }
}

export function toggleMuted() {
  setMuted(!muted)
  return muted
}

export const isMuted = () => muted
export function setMuted(value: boolean) {
  const changed = muted !== value
  muted = value
  try {
    localStorage.setItem(key, value ? 'off' : 'on')
  } catch {
    /* Keep the session preference. */
  }
  if (changed) listeners.forEach(notify => notify())
}

const sweeps = {
  hit: [240, 55, 0.12],
  crit: [980, 110, 0.22],
  counter: [160, 38, 0.32],
  bossClear: [330, 990, 0.45],
  card: [460, 760, 0.09],
  flip: [620, 310, 0.045, 0.035],
  correct: [520, 780, 0.14, 0.055],
  wrong: [290, 175, 0.16, 0.05],
  boom: [145, 36, 0.28, 0.075],
  combo: [660, 1320, 0.18, 0.05],
  circuit: [350, 1050, 0.21, 0.045],
  stamp: [210, 75, 0.085, 0.07],
  victory: [392, 1176, 0.38, 0.06],
}

export function playSound(effect: keyof typeof sweeps) {
  if (muted || typeof window === 'undefined') return
  try {
    const Audio =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) return
    const ctx = (context ??= new Audio())
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const [from, to, length, peak = 0.09] = sweeps[effect]
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = effect === 'counter' ? 'sawtooth' : 'triangle'
    osc.frequency.setValueAtTime(from, t).exponentialRampToValueAtTime(to, t + length)
    gain.gain
      .setValueAtTime(0, t)
      .linearRampToValueAtTime(peak, t + 0.006)
      .exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + length)
  } catch {
    /* Audio is optional, including in restricted browsers. */
  }
}

export { playSound as playSfx }
