import './style.css'
import { appState, setActiveTab, setMuted } from './state.ts'
import { tickAll, formatRemaining, getRemainingSeconds } from './timer.ts'
import { setOnFinish } from './timer.ts'
import { initAudio, applyMute, playFinish } from './audio.ts'
import { buildLayout, switchPanels } from './views/layout.ts'
import { createSleepView } from './views/sleep-view.ts'
import { createSchoolView } from './views/school-view.ts'
import type { TabName } from './state.ts'

// ─── Bootstrap ───────────────────────────────────────────────────────────────

const app = document.getElementById('app')!
const layout = buildLayout(app)

const sleepView = createSleepView(layout.sleepPanel)
const schoolView = createSchoolView(layout.schoolPanel)

// Wire up immediate display update on timer actions
sleepView.controls.setOnAction(updateTimerDisplay)
schoolView.controls.setOnAction(updateTimerDisplay)

// Activate sleep view by default
sleepView.mount()

// ─── Tab switching ────────────────────────────────────────────────────────────

function switchToTab(tab: TabName): void {
  if (appState.activeTab === tab) return
  setActiveTab(tab)
  switchPanels(tab, layout)

  if (tab === 'sleep') {
    schoolView.unmount()
    sleepView.mount()
  } else {
    sleepView.unmount()
    schoolView.mount()
  }

  updateTimerDisplay()
}

layout.sleepTabBtn.addEventListener('click', () => switchToTab('sleep'))
layout.schoolTabBtn.addEventListener('click', () => switchToTab('school'))

// ─── Mute ─────────────────────────────────────────────────────────────────────

layout.muteBtn.addEventListener('click', () => {
  const muted = !appState.muted
  setMuted(muted)
  applyMute(muted)
  layout.muteBtn.textContent = muted ? '🔇' : '🔊'
  layout.muteBtn.setAttribute('aria-label', muted ? 'Włącz dźwięk' : 'Wycisz dźwięk')
})

// ─── Timer display update ─────────────────────────────────────────────────────

function updateTimerDisplay(): void {
  const tab = appState.activeTab
  const remaining = getRemainingSeconds(tab)
  const state = appState.timers[tab]
  const text = state.status === 'idle' ? '––:––:––' : formatRemaining(remaining)
  if (layout.timerDisplay.textContent !== text) {
    layout.timerDisplay.textContent = text
  }

  // Update controls
  if (tab === 'sleep') sleepView.updateTimerDisplay()
  else schoolView.updateTimerDisplay()
}

// ─── Finish callback ──────────────────────────────────────────────────────────

setOnFinish((tab: TabName) => {
  playFinish(tab)
  updateTimerDisplay()
})

// ─── Tick loop (every second) ─────────────────────────────────────────────────

initAudio()
updateTimerDisplay()

setInterval(() => {
  tickAll()
  updateTimerDisplay()
}, 1000)
