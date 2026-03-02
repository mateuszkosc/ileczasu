import { appState, setAudioUnlocked } from './state.ts'
import type { TabName } from './state.ts'

let ctx: AudioContext | null = null
let masterGain: GainNode | null = null

function getCtx(): AudioContext | null {
  return ctx
}

// ─── Unlock on first user interaction ────────────────────────────────────────

function unlock(): void {
  if (ctx) return
  ctx = new AudioContext()
  masterGain = ctx.createGain()
  masterGain.gain.value = appState.muted ? 0 : 1
  masterGain.connect(ctx.destination)
  setAudioUnlocked(true)
}

export function initAudio(): void {
  const events: Array<keyof DocumentEventMap> = ['click', 'touchstart', 'keydown']
  const handler = (): void => {
    unlock()
    events.forEach(e => document.removeEventListener(e, handler))
  }
  events.forEach(e => document.addEventListener(e, handler, { once: false, passive: true }))
}

// ─── Mute ────────────────────────────────────────────────────────────────────

export function applyMute(muted: boolean): void {
  if (!masterGain) return
  masterGain.gain.setTargetAtTime(muted ? 0 : 1, getCtx()!.currentTime, 0.05)
}

// ─── Crunch sound (white noise burst) ────────────────────────────────────────

export function playCrunch(): void {
  if (!ctx || !masterGain || appState.muted) return

  const bufLen = Math.floor(ctx.sampleRate * 0.12) // 120ms
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < bufLen; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufLen) // fade out
  }

  const source = ctx.createBufferSource()
  source.buffer = buf

  const gain = ctx.createGain()
  gain.gain.setValueAtTime(0, ctx.currentTime)
  gain.gain.linearRampToValueAtTime(0.35, ctx.currentTime + 0.01)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12)

  // pitch filter for "crunch" character
  const filter = ctx.createBiquadFilter()
  filter.type = 'bandpass'
  filter.frequency.value = 1200
  filter.Q.value = 0.8

  source.connect(filter)
  filter.connect(gain)
  gain.connect(masterGain)
  source.start()
  source.stop(ctx.currentTime + 0.13)
}

// ─── Finish sound ─────────────────────────────────────────────────────────────

export function playFinish(tab: TabName): void {
  if (!ctx || !masterGain || appState.muted) return

  const isSleep = tab === 'sleep'
  // C5=523, E5=659, G5=784, C6=1047
  const freqs = isSleep ? [523, 659, 784] : [523, 659, 784, 1047]
  const noteDur = isSleep ? 0.3 : 0.2
  const gap = isSleep ? 0.05 : 0.03
  const vol = isSleep ? 0.25 : 0.4

  freqs.forEach((freq, i) => {
    const startTime = ctx!.currentTime + i * (noteDur + gap)
    const osc = ctx!.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq

    const g = ctx!.createGain()
    g.gain.setValueAtTime(0, startTime)
    g.gain.linearRampToValueAtTime(vol, startTime + 0.02)
    g.gain.exponentialRampToValueAtTime(0.001, startTime + noteDur)

    osc.connect(g)
    g.connect(masterGain!)
    osc.start(startTime)
    osc.stop(startTime + noteDur + 0.01)
  })
}
