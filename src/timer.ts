import { appState, type TabName } from './state.ts'

// ─── Helpers ─────────────────────────────────────────────────────────────────

function calcTotalSecondsToTime(h: number, m: number): number {
  const now = new Date()
  const target = new Date(now)
  target.setHours(h, m, 0, 0)
  if (target <= now) {
    target.setDate(target.getDate() + 1)
  }
  return Math.round((target.getTime() - now.getTime()) / 1000)
}

export function formatRemaining(seconds: number): string {
  const s = Math.max(0, seconds)
  const hh = Math.floor(s / 3600)
  const mm = Math.floor((s % 3600) / 60)
  const ss = s % 60
  return [hh, mm, ss].map(n => String(n).padStart(2, '0')).join(':')
}

export function getProgressSmooth(tab: TabName): number {
  const t = appState.timers[tab]
  if (t.status !== 'running' || t.totalSeconds === 0) {
    return t.totalSeconds > 0 ? t.elapsedSeconds / t.totalSeconds : 0
  }
  const elapsed = (Date.now() - (t.startedAt ?? Date.now()) + t.accumulatedMs) / 1000
  return Math.min(1, elapsed / t.totalSeconds)
}

export function getRemainingSeconds(tab: TabName): number {
  const t = appState.timers[tab]
  return Math.max(0, t.totalSeconds - t.elapsedSeconds)
}

// ─── Actions ─────────────────────────────────────────────────────────────────

export type FinishCallback = (tab: TabName) => void
let onFinish: FinishCallback | null = null

export function setOnFinish(cb: FinishCallback): void {
  onFinish = cb
}

export function startTimer(tab: TabName): void {
  const t = appState.timers[tab]
  if (t.status === 'running') return

  if (t.status === 'idle' || t.status === 'finished') {
    // fresh start — recalculate totalSeconds
    if (t.mode === 'toTime') {
      t.totalSeconds = calcTotalSecondsToTime(t.targetHour, t.targetMinute)
    } else {
      t.totalSeconds = t.durationMinutes * 60
    }
    t.elapsedSeconds = 0
    t.accumulatedMs = 0
  }

  t.startedAt = Date.now()
  t.status = 'running'
}

export function pauseTimer(tab: TabName): void {
  const t = appState.timers[tab]
  if (t.status !== 'running') return
  t.accumulatedMs += Date.now() - (t.startedAt ?? Date.now())
  t.startedAt = null
  t.status = 'paused'
}

export function resumeTimer(tab: TabName): void {
  const t = appState.timers[tab]
  if (t.status !== 'paused') return
  t.startedAt = Date.now()
  t.status = 'running'
}

export function resetTimer(tab: TabName): void {
  const t = appState.timers[tab]
  t.status = 'idle'
  t.elapsedSeconds = 0
  t.accumulatedMs = 0
  t.startedAt = null
  t.totalSeconds = 0
}

function finishTimer(tab: TabName): void {
  const t = appState.timers[tab]
  t.status = 'finished'
  t.elapsedSeconds = t.totalSeconds
  onFinish?.(tab)
}

// ─── Tick (called every second by setInterval in main.ts) ────────────────────

export function tickAll(): void {
  const tabs: TabName[] = ['sleep', 'school']
  for (const tab of tabs) {
    const t = appState.timers[tab]
    if (t.status !== 'running') continue

    const elapsedMs = Date.now() - (t.startedAt ?? Date.now()) + t.accumulatedMs
    t.elapsedSeconds = Math.floor(elapsedMs / 1000)

    if (t.elapsedSeconds >= t.totalSeconds) {
      finishTimer(tab)
    }
  }
}
