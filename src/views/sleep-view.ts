import { createRenderer, type Renderer } from '../animation/renderer.ts'
import { createControls, type ControlsComponent } from './controls.ts'
import { createChecklist, type ChecklistComponent } from '../checklist.ts'
import { appState } from '../state.ts'

export interface SleepView {
  renderer: Renderer
  controls: ControlsComponent
  checklist: ChecklistComponent
  canvas: HTMLCanvasElement
  updateTimerDisplay: () => void
  mount: () => void
  unmount: () => void
}

export function createSleepView(panel: HTMLElement): SleepView {
  panel.innerHTML = ''
  panel.className = 'tab-panel tab-panel--sleep tab-panel--active'

  // ── Canvas area ───────────────────────────────────────────────────────────
  const canvasWrap = document.createElement('div')
  canvasWrap.className = 'canvas-wrap'

  const canvas = document.createElement('canvas')
  canvas.className = 'scene-canvas'
  canvasWrap.appendChild(canvas)

  // ── Controls ──────────────────────────────────────────────────────────────
  const controlsComp = createControls('sleep')
  controlsComp.root.className += ' controls--sleep'

  // ── Checklist ─────────────────────────────────────────────────────────────
  const checklistComp = createChecklist('sleep')

  panel.append(canvasWrap, controlsComp.root, checklistComp.root)

  // ── Renderer ──────────────────────────────────────────────────────────────
  function sizeCanvas(): void {
    const rect = canvasWrap.getBoundingClientRect()
    const W = Math.max(100, rect.width)
    const H = Math.max(100, rect.height)
    if (canvas.width !== W || canvas.height !== H) {
      canvas.width = W
      canvas.height = H
      renderer.resize(W, H)
    }
  }

  let renderer: Renderer

  // Init canvas size after DOM is laid out
  requestAnimationFrame(() => {
    sizeCanvas()
  })

  renderer = createRenderer(canvas, 'sleep')

  // Debounced resize
  let resizeTimer = 0
  const onResize = (): void => {
    clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => sizeCanvas(), 120)
  }

  function mount(): void {
    sizeCanvas()
    renderer.start()
    window.addEventListener('resize', onResize)
  }

  function unmount(): void {
    renderer.stop()
    window.removeEventListener('resize', onResize)
  }

  function updateTimerDisplay(): void {
    controlsComp.update(appState.timers.sleep)
  }

  return { renderer, controls: controlsComp, checklist: checklistComp, canvas, updateTimerDisplay, mount, unmount }
}
