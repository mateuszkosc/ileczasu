// ─── Types ───────────────────────────────────────────────────────────────────

export type TabName = 'sleep' | 'school'
export type TimerMode = 'toTime' | 'duration'
export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished'

export interface TimerState {
  mode: TimerMode

  // tryb toTime
  targetHour: number   // 0–23
  targetMinute: number // 0–59

  // tryb duration
  durationMinutes: number // 1–1440

  // runtime
  status: TimerStatus
  totalSeconds: number
  elapsedSeconds: number
  startedAt: number | null  // Date.now() przy ostatnim resume
  accumulatedMs: number     // suma ms przed ostatnią pauzą
}

export interface ChecklistItem {
  id: string
  text: string
  checked: boolean
}

export interface AppState {
  activeTab: TabName
  muted: boolean
  audioUnlocked: boolean
  timers: Record<TabName, TimerState>
  checklists: Record<TabName, ChecklistItem[]>
}

// ─── Defaults ────────────────────────────────────────────────────────────────

function createDefaultTimerState(tab: TabName): TimerState {
  const defaults: Record<TabName, { h: number; m: number }> = {
    sleep:  { h: 20, m: 0 },
    school: { h: 6,  m: 50 },
  }
  const d = defaults[tab]
  return {
    mode: 'toTime',
    targetHour: d.h,
    targetMinute: d.m,
    durationMinutes: 30,
    status: 'idle',
    totalSeconds: 0,
    elapsedSeconds: 0,
    startedAt: null,
    accumulatedMs: 0,
  }
}

// ─── Singleton ────────────────────────────────────────────────────────────────

export const appState: AppState = {
  activeTab: 'sleep',
  muted: false,
  audioUnlocked: false,
  timers: {
    sleep: createDefaultTimerState('sleep'),
    school: createDefaultTimerState('school'),
  },
  checklists: {
    sleep: [],
    school: [],
  },
}

// ─── Mutators ─────────────────────────────────────────────────────────────────

export function setActiveTab(tab: TabName): void {
  appState.activeTab = tab
}

export function setMuted(v: boolean): void {
  appState.muted = v
}

export function setAudioUnlocked(v: boolean): void {
  appState.audioUnlocked = v
}

export function setMode(tab: TabName, mode: TimerMode): void {
  appState.timers[tab].mode = mode
}

export function setTargetTime(tab: TabName, h: number, m: number): void {
  appState.timers[tab].targetHour = Math.max(0, Math.min(23, Math.floor(h)))
  appState.timers[tab].targetMinute = Math.max(0, Math.min(59, Math.floor(m)))
}

export function setDurationMinutes(tab: TabName, minutes: number): void {
  appState.timers[tab].durationMinutes = Math.max(1, Math.min(1440, Math.floor(minutes)))
}
