import type { TabName, TimerState } from '../state.ts'
import { setMode, setTargetTime, setDurationMinutes } from '../state.ts'
import { startTimer, pauseTimer, resumeTimer, resetTimer } from '../timer.ts'

export interface ControlsComponent {
  root: HTMLElement
  update: (state: TimerState) => void
  setOnAction: (cb: () => void) => void
}

export function createControls(tab: TabName): ControlsComponent {
  const root = document.createElement('div')
  root.className = 'controls'

  // ── Mode switch ──────────────────────────────────────────────────────────
  const modeSwitchRow = document.createElement('div')
  modeSwitchRow.className = 'mode-switch'

  const modeToTimeBtn = document.createElement('button')
  modeToTimeBtn.type = 'button'
  modeToTimeBtn.className = 'mode-btn mode-btn--active'
  modeToTimeBtn.textContent = '🕐 Do godziny'

  const modeDurationBtn = document.createElement('button')
  modeDurationBtn.type = 'button'
  modeDurationBtn.className = 'mode-btn'
  modeDurationBtn.textContent = '⏱ Określony czas'

  modeSwitchRow.append(modeToTimeBtn, modeDurationBtn)

  // ── To-time inputs ────────────────────────────────────────────────────────
  const toTimeSection = document.createElement('div')
  toTimeSection.className = 'input-section input-section--visible'

  const toTimeLabel = document.createElement('label')
  toTimeLabel.className = 'input-label'
  toTimeLabel.textContent = 'Odlicz do godziny:'

  const timeInput = document.createElement('input')
  timeInput.type = 'time'
  timeInput.className = 'time-input'
  timeInput.value = tab === 'sleep' ? '20:00' : '06:50'
  timeInput.setAttribute('aria-label', 'Docelowa godzina')

  toTimeSection.append(toTimeLabel, timeInput)

  // ── Duration inputs ───────────────────────────────────────────────────────
  const durationSection = document.createElement('div')
  durationSection.className = 'input-section input-section--hidden'

  const durationLabel = document.createElement('label')
  durationLabel.className = 'input-label'
  durationLabel.textContent = 'Odlicz przez:'

  const durationRow = document.createElement('div')
  durationRow.className = 'duration-row'

  const hoursSelect = document.createElement('select')
  hoursSelect.className = 'duration-select'
  hoursSelect.setAttribute('aria-label', 'Godziny')
  for (let h = 0; h < 24; h++) {
    const opt = document.createElement('option')
    opt.value = String(h)
    opt.textContent = `${h} godz.`
    hoursSelect.appendChild(opt)
  }

  const minutesSelect = document.createElement('select')
  minutesSelect.className = 'duration-select'
  minutesSelect.setAttribute('aria-label', 'Minuty')
  for (let m = 0; m < 60; m++) {
    const opt = document.createElement('option')
    opt.value = String(m)
    opt.textContent = `${m} min.`
    minutesSelect.appendChild(opt)
  }
  minutesSelect.value = '30' // default 30 min

  durationRow.append(hoursSelect, minutesSelect)
  durationSection.append(durationLabel, durationRow)

  // ── Action buttons ────────────────────────────────────────────────────────
  const btnRow = document.createElement('div')
  btnRow.className = 'btn-row'

  const startBtn = document.createElement('button')
  startBtn.type = 'button'
  startBtn.className = 'btn btn--primary btn--start'
  startBtn.textContent = '▶ Start'

  const pauseBtn = document.createElement('button')
  pauseBtn.type = 'button'
  pauseBtn.className = 'btn btn--secondary btn--pause btn--hidden'
  pauseBtn.textContent = '⏸ Pauza'

  const resumeBtn = document.createElement('button')
  resumeBtn.type = 'button'
  resumeBtn.className = 'btn btn--primary btn--resume btn--hidden'
  resumeBtn.textContent = '▶ Wznów'

  const resetBtn = document.createElement('button')
  resetBtn.type = 'button'
  resetBtn.className = 'btn btn--danger btn--reset btn--hidden'
  resetBtn.textContent = '↺ Reset'

  btnRow.append(startBtn, pauseBtn, resumeBtn, resetBtn)

  root.append(modeSwitchRow, toTimeSection, durationSection, btnRow)

  // ── Event handlers ────────────────────────────────────────────────────────

  modeToTimeBtn.addEventListener('click', () => {
    setMode(tab, 'toTime')
    modeToTimeBtn.className = 'mode-btn mode-btn--active'
    modeDurationBtn.className = 'mode-btn'
    toTimeSection.className = 'input-section input-section--visible'
    durationSection.className = 'input-section input-section--hidden'
  })

  modeDurationBtn.addEventListener('click', () => {
    setMode(tab, 'duration')
    modeDurationBtn.className = 'mode-btn mode-btn--active'
    modeToTimeBtn.className = 'mode-btn'
    toTimeSection.className = 'input-section input-section--hidden'
    durationSection.className = 'input-section input-section--visible'
  })

  timeInput.addEventListener('change', () => {
    const [h, m] = timeInput.value.split(':').map(Number)
    if (!isNaN(h) && !isNaN(m)) setTargetTime(tab, h, m)
  })

  function onDurationChange(): void {
    const h = parseInt(hoursSelect.value, 10) || 0
    const m = parseInt(minutesSelect.value, 10) || 0
    const total = h * 60 + m
    setDurationMinutes(tab, Math.max(1, total))
  }
  hoursSelect.addEventListener('change', onDurationChange)
  minutesSelect.addEventListener('change', onDurationChange)

  let onAction: (() => void) | null = null

  startBtn.addEventListener('click', () => { startTimer(tab); onAction?.() })
  pauseBtn.addEventListener('click', () => { pauseTimer(tab); onAction?.() })
  resumeBtn.addEventListener('click', () => { resumeTimer(tab); onAction?.() })
  resetBtn.addEventListener('click', () => { resetTimer(tab); onAction?.() })

  // ── Update ─────────────────────────────────────────────────────────────────

  function update(state: TimerState): void {
    // Sync mode buttons
    if (state.mode === 'toTime') {
      modeToTimeBtn.className = 'mode-btn mode-btn--active'
      modeDurationBtn.className = 'mode-btn'
      toTimeSection.className = 'input-section input-section--visible'
      durationSection.className = 'input-section input-section--hidden'
    } else {
      modeDurationBtn.className = 'mode-btn mode-btn--active'
      modeToTimeBtn.className = 'mode-btn'
      toTimeSection.className = 'input-section input-section--hidden'
      durationSection.className = 'input-section input-section--visible'
    }

    // Disable inputs when running
    const locked = state.status === 'running' || state.status === 'paused'
    timeInput.disabled = locked
    hoursSelect.disabled = locked
    minutesSelect.disabled = locked
    modeToTimeBtn.disabled = locked
    modeDurationBtn.disabled = locked

    // Button visibility
    const isIdle = state.status === 'idle' || state.status === 'finished'
    const isRunning = state.status === 'running'
    const isPaused = state.status === 'paused'

    startBtn.className = `btn btn--primary btn--start${isIdle ? '' : ' btn--hidden'}`
    pauseBtn.className = `btn btn--secondary btn--pause${isRunning ? '' : ' btn--hidden'}`
    resumeBtn.className = `btn btn--primary btn--resume${isPaused ? '' : ' btn--hidden'}`
    resetBtn.className = `btn btn--danger btn--reset${!isIdle ? '' : ' btn--hidden'}`
  }

  return {
    root,
    update,
    setOnAction(cb: () => void) { onAction = cb },
  }
}
