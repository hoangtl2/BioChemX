const key = 'biochemx:v1:ui:sfx'
let context: AudioContext | undefined
let muted = false
try {
  muted = localStorage.getItem(key) === 'off'
} catch {
  /* Storage may be blocked. */
}

export const isMuted = () => muted
export function setMuted(value: boolean) {
  muted = value
  try {
    localStorage.setItem(key, value ? 'off' : 'on')
  } catch {
    /* Keep the session preference. */
  }
}

const sweeps = {
  hit: [240, 55, 0.12],
  crit: [980, 110, 0.22],
  counter: [160, 38, 0.32],
  bossClear: [330, 990, 0.45],
  card: [460, 760, 0.09],
}

export function playSfx(effect: keyof typeof sweeps) {
  if (muted || typeof window === 'undefined') return
  try {
    const Audio =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Audio) return
    const ctx = (context ??= new Audio())
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    const [from, to, length] = sweeps[effect]
    const t = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = effect === 'counter' ? 'sawtooth' : 'triangle'
    osc.frequency.setValueAtTime(from, t).exponentialRampToValueAtTime(to, t + length)
    gain.gain
      .setValueAtTime(0, t)
      .linearRampToValueAtTime(0.09, t + 0.006)
      .exponentialRampToValueAtTime(0.0001, t + length)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + length)
  } catch {
    /* Audio is optional, including in restricted browsers. */
  }
}
