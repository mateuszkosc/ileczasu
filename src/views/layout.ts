import type { TabName } from '../state.ts'

export interface LayoutElements {
  header: HTMLElement
  sleepTabBtn: HTMLButtonElement
  schoolTabBtn: HTMLButtonElement
  muteBtn: HTMLButtonElement
  timerDisplay: HTMLElement
  sleepPanel: HTMLElement
  schoolPanel: HTMLElement
}

export function buildLayout(app: HTMLElement): LayoutElements {
  app.innerHTML = ''

  // ── Header ──────────────────────────────────────────────────────────────────
  const header = document.createElement('header')
  header.className = 'app-header'

  const tabs = document.createElement('div')
  tabs.className = 'tab-bar'

  const sleepTabBtn = document.createElement('button')
  sleepTabBtn.className = 'tab-btn tab-btn--active'
  sleepTabBtn.dataset.tab = 'sleep'
  sleepTabBtn.textContent = '🌙 Sen'
  sleepTabBtn.type = 'button'
  sleepTabBtn.setAttribute('aria-selected', 'true')

  const schoolTabBtn = document.createElement('button')
  schoolTabBtn.className = 'tab-btn'
  schoolTabBtn.dataset.tab = 'school'
  schoolTabBtn.textContent = '🎒 Szkoła'
  schoolTabBtn.type = 'button'
  schoolTabBtn.setAttribute('aria-selected', 'false')

  tabs.append(sleepTabBtn, schoolTabBtn)

  const muteBtn = document.createElement('button')
  muteBtn.className = 'mute-btn'
  muteBtn.textContent = '🔊'
  muteBtn.type = 'button'
  muteBtn.title = 'Wycisz / włącz dźwięk'
  muteBtn.setAttribute('aria-label', 'Wycisz dźwięk')

  header.append(tabs, muteBtn)

  // ── Timer display (sticky) ────────────────────────────────────────────────
  const timerDisplay = document.createElement('div')
  timerDisplay.className = 'timer-display'
  timerDisplay.textContent = '––:––:––'
  timerDisplay.setAttribute('aria-live', 'polite')
  timerDisplay.setAttribute('aria-atomic', 'true')

  // ── Tab panels ────────────────────────────────────────────────────────────
  const sleepPanel = document.createElement('div')
  sleepPanel.className = 'tab-panel tab-panel--active'
  sleepPanel.dataset.tab = 'sleep'

  const schoolPanel = document.createElement('div')
  schoolPanel.className = 'tab-panel tab-panel--hidden'
  schoolPanel.dataset.tab = 'school'

  app.append(header, timerDisplay, sleepPanel, schoolPanel)

  return { header, sleepTabBtn, schoolTabBtn, muteBtn, timerDisplay, sleepPanel, schoolPanel }
}

export function switchPanels(
  active: TabName,
  elements: LayoutElements,
): void {
  const { sleepTabBtn, schoolTabBtn, sleepPanel, schoolPanel } = elements

  if (active === 'sleep') {
    sleepPanel.classList.remove('tab-panel--hidden'); sleepPanel.classList.add('tab-panel--active')
    schoolPanel.classList.remove('tab-panel--active'); schoolPanel.classList.add('tab-panel--hidden')
    sleepTabBtn.className = 'tab-btn tab-btn--active'
    schoolTabBtn.className = 'tab-btn'
    sleepTabBtn.setAttribute('aria-selected', 'true')
    schoolTabBtn.setAttribute('aria-selected', 'false')
  } else {
    sleepPanel.classList.remove('tab-panel--active'); sleepPanel.classList.add('tab-panel--hidden')
    schoolPanel.classList.remove('tab-panel--hidden'); schoolPanel.classList.add('tab-panel--active')
    sleepTabBtn.className = 'tab-btn'
    schoolTabBtn.className = 'tab-btn tab-btn--active'
    sleepTabBtn.setAttribute('aria-selected', 'false')
    schoolTabBtn.setAttribute('aria-selected', 'true')
  }
}
