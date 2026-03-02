import { appState, type TabName } from '../state.ts'
import { getProgressSmooth } from '../timer.ts'
import {
  buildSerpentine,
  getPositionOnPath,
  getObjectPositionsSpaced,
  type PathData,
} from './serpentine.ts'
import { drawBlob } from './blob.ts'
import { drawObjects } from './objects.ts'
import { playCrunch } from '../audio.ts'
import {
  initSleepScene,
  updateSleepScene,
  drawSleepScene,
} from './sleep-scene.ts'
import {
  initSchoolScene,
  updateSchoolScene,
  drawSchoolScene,
} from './school-scene.ts'

const BASE_SNAKE_SEGMENTS = 4
const SEGMENT_SPACING_PX = 20
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

export interface Renderer {
  start: () => void
  stop: () => void
  resize: (W: number, H: number) => void
  resetEaten: () => void
}

function objectSpacingForWidth(W: number): number {
  return W > 1700 ? 300 : 100
}

export function createRenderer(canvas: HTMLCanvasElement, tab: TabName): Renderer {
  const ctx = canvas.getContext('2d')!
  let rafId = 0
  let lastTime = 0
  let pathData: PathData = buildSerpentine(canvas.width, canvas.height)
  let currentSpacingPx = objectSpacingForWidth(canvas.width)
  let objectPositions = getObjectPositionsSpaced(pathData, currentSpacingPx)
  let eaten: boolean[] = new Array(objectPositions.length).fill(false)
  let finishStartTime = -1  // ms timestamp when sleep timer finished, -1 = not yet

  // Init scene
  if (tab === 'sleep') initSleepScene(canvas.width, canvas.height)
  else initSchoolScene(canvas.width, canvas.height)

  function loop(ts: number): void {
    if (rafId === 0) return
    const dt = Math.min((ts - lastTime) / 1000, 0.1) // cap at 100ms
    lastTime = ts

    const W = canvas.width
    const H = canvas.height

    ctx.clearRect(0, 0, W, H)

    // Update & draw scene
    if (!reducedMotion) {
      if (tab === 'sleep') updateSleepScene(dt)
      else updateSchoolScene(dt)
    }
    if (tab === 'sleep') drawSleepScene(ctx, W, H, ts / 1000, reducedMotion)
    else drawSchoolScene(ctx, W, H, ts / 1000, reducedMotion)

    const timerState = appState.timers[tab]

    if (timerState.status === 'finished') {
      if (tab === 'sleep') {
        if (finishStartTime < 0) finishStartTime = ts
        const finishProgress = Math.min((ts - finishStartTime) / 3000, 1)
        if (finishProgress < 1) {
          drawTrail(ctx, pathData)
          const finalEatenCount = eaten.filter(Boolean).length
          const endPos = getPositionOnPath(1, pathData)
          const segDelta = SEGMENT_SPACING_PX / pathData.totalLength
          const finishSegPositions: Array<{ x: number; y: number }> = []
          for (let i = 1; i <= finalEatenCount; i++) {
            const segProg = Math.max(0, 1 - i * segDelta)
            finishSegPositions.push(getPositionOnPath(segProg, pathData))
          }
          drawBlob(ctx, {
            x: endPos.x, y: endPos.y, radius: 22,
            time: ts / 1000, angle: endPos.angle, theme: 'sleep',
            segmentPositions: finishSegPositions,
            eatenCount: finalEatenCount,
            finishProgress,
          })
          rafId = requestAnimationFrame(loop)
          return
        }
        // finishProgress >= 1: fall through to overlay
      }
      drawFinishOverlay(ctx, W, H, tab, ts / 1000)
      rafId = requestAnimationFrame(loop)
      return
    }

    if (timerState.status === 'idle') {
      // Draw objects but no blob movement
      drawTrail(ctx, pathData)
      drawObjects(ctx, objectPositions, eaten, tab, ts / 1000)
      drawBlob(ctx, {
        x: objectPositions[0]?.x ?? 50,
        y: objectPositions[0]?.y ?? 50,
        radius: 22,
        time: ts / 1000,
        angle: 0,
        theme: tab,
      })
      rafId = requestAnimationFrame(loop)
      return
    }

    // Progress & blob position
    const progress = getProgressSmooth(tab)
    const pos = getPositionOnPath(progress, pathData)

    // Check eaten objects
    for (let i = 0; i < objectPositions.length; i++) {
      const threshold = ((i + 1) * currentSpacingPx) / pathData.totalLength
      if (!eaten[i] && progress >= threshold - 0.005) {
        eaten[i] = true
        if (!appState.muted && appState.audioUnlocked) {
          playCrunch()
        }
      }
    }

    // Draw trail
    drawTrail(ctx, pathData)

    // Draw objects
    drawObjects(ctx, objectPositions, eaten, tab, ts / 1000)

    // Compute segment positions along the path
    const eatenCount = eaten.filter(Boolean).length
    // Snake (school): base segments + 1 per eaten; Rocket (sleep): 1 per eaten (astronauts)
    const segCount = tab === 'sleep' ? eatenCount : BASE_SNAKE_SEGMENTS + eatenCount
    const segDelta = SEGMENT_SPACING_PX / pathData.totalLength
    const segmentPositions: Array<{ x: number; y: number }> = []
    for (let i = 1; i <= segCount; i++) {
      const segProg = Math.max(0, progress - i * segDelta)
      const sp = getPositionOnPath(segProg, pathData)
      segmentPositions.push({ x: sp.x, y: sp.y })
    }

    // Draw blob
    drawBlob(ctx, {
      x: pos.x,
      y: pos.y,
      radius: 22,
      time: ts / 1000,
      angle: pos.angle,
      theme: tab,
      segmentPositions,
      eatenCount,
    })

    rafId = requestAnimationFrame(loop)
  }

  function drawTrail(ctx: CanvasRenderingContext2D, path: PathData): void {
    if (path.waypoints.length < 2) return
    ctx.save()
    ctx.setLineDash([8, 14])
    ctx.lineDashOffset = 0
    ctx.strokeStyle = tab === 'sleep'
      ? 'rgba(160, 120, 220, 0.35)'
      : 'rgba(255, 200, 50, 0.35)'
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(path.waypoints[0].x, path.waypoints[0].y)
    for (let i = 1; i < path.waypoints.length; i++) {
      ctx.lineTo(path.waypoints[i].x, path.waypoints[i].y)
    }
    ctx.stroke()
    ctx.restore()
  }

  return {
    start() {
      if (rafId) return
      lastTime = performance.now()
      rafId = requestAnimationFrame(loop)
    },
    stop() {
      if (rafId) {
        cancelAnimationFrame(rafId)
        rafId = 0
      }
    },
    resize(W: number, H: number) {
      canvas.width = W
      canvas.height = H
      pathData = buildSerpentine(W, H)
      currentSpacingPx = objectSpacingForWidth(W)
      objectPositions = getObjectPositionsSpaced(pathData, currentSpacingPx)
      eaten = new Array(objectPositions.length).fill(false)
      if (tab === 'sleep') initSleepScene(W, H)
      else initSchoolScene(W, H)
    },
    resetEaten() {
      eaten = new Array(objectPositions.length).fill(false)
      finishStartTime = -1
    },
  }
}

// ─── Finish overlay ───────────────────────────────────────────────────────────

interface Confetti {
  x: number; y: number; vx: number; vy: number
  color: string; r: number; rotation: number; rotSpeed: number
}

const confetti: Confetti[] = []
let confettiInit = false

function initConfetti(W: number, H: number): void {
  confetti.length = 0
  for (let i = 0; i < 40; i++) {
    confetti.push({
      x: Math.random() * W,
      y: Math.random() * H * 0.4,
      vx: (Math.random() - 0.5) * 80,
      vy: 30 + Math.random() * 60,
      color: ['#ffd740', '#ff6d6d', '#69f0ae', '#40c4ff', '#ea80fc'][Math.floor(Math.random() * 5)],
      r: 5 + Math.random() * 6,
      rotation: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 4,
    })
  }
  confettiInit = true
}

function drawFinishOverlay(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  tab: TabName,
  time: number,
): void {
  if (tab === 'school') {
    if (!confettiInit) initConfetti(W, H)

    ctx.save()
    ctx.fillStyle = 'rgba(255, 248, 210, 0.75)'
    ctx.fillRect(0, 0, W, H)

    // Animate confetti
    confetti.forEach(c => {
      c.x += c.vx / 60
      c.y += c.vy / 60
      c.rotation += c.rotSpeed / 60
      if (c.y > H + 20) { c.y = -20; c.x = Math.random() * W }
    })
    confetti.forEach(c => {
      ctx.save()
      ctx.translate(c.x, c.y)
      ctx.rotate(c.rotation)
      ctx.fillStyle = c.color
      ctx.fillRect(-c.r / 2, -c.r / 4, c.r, c.r / 2)
      ctx.restore()
    })

    // Text
    const scale = 1 + 0.04 * Math.sin(time * 4)
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.scale(scale, scale)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `bold ${Math.min(W * 0.09, 64)}px Nunito, sans-serif`
    ctx.fillStyle = '#e65100'
    ctx.shadowColor = '#fff9c4'
    ctx.shadowBlur = 20
    ctx.fillText('Czas do szkoły! 🎒', 0, 0)
    ctx.restore()
    ctx.restore()
  } else {
    // Sleep overlay
    ctx.save()
    ctx.fillStyle = 'rgba(10, 8, 30, 0.7)'
    ctx.fillRect(0, 0, W, H)

    const scale = 1 + 0.025 * Math.sin(time * 1.8)
    ctx.save()
    ctx.translate(W / 2, H / 2)
    ctx.scale(scale, scale)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `bold ${Math.min(W * 0.09, 60)}px Nunito, sans-serif`
    ctx.fillStyle = '#e8d5ff'
    ctx.shadowColor = '#9b59b6'
    ctx.shadowBlur = 30
    ctx.fillText('Czas już spać! 🌙', 0, 0)
    ctx.restore()
    ctx.restore()
  }
}
