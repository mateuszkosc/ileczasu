// ─── Creature drawing (Snake for day, Rocket for night) ───────────────────────

export interface BlobOptions {
  x: number
  y: number
  radius: number
  time: number    // seconds, for animation
  angle: number   // radians, direction of travel
  theme: 'sleep' | 'school'
  segmentPositions?: Array<{ x: number; y: number }>  // pre-computed segment positions
  eatenCount?: number       // total eaten objects (for finish animation stagger)
  finishProgress?: number   // 0→1 during astronaut return animation (sleep only)
}

export function drawBlob(ctx: CanvasRenderingContext2D, opts: BlobOptions): void {
  if (opts.theme === 'school') {
    drawSnake(ctx, opts)   // Dzień = Wąż
  } else {
    drawRocket(ctx, opts)  // Noc = Rakieta
  }
}

// ─── Snake (school/day) ──────────────────────────────────────────────────────

function drawSnake(ctx: CanvasRenderingContext2D, opts: BlobOptions): void {
  const { x, y, radius, time, angle, segmentPositions = [] } = opts

  // --- Body segments (tail → just before head, so head draws on top) ---
  const segLen = segmentPositions.length
  for (let i = segLen - 1; i >= 0; i--) {
    const t = segLen > 1 ? i / (segLen - 1) : 0  // 0=nearest head, 1=tail
    const segR = radius * (0.85 - 0.35 * t)       // taper: large near head, small at tail
    ctx.beginPath()
    ctx.arc(segmentPositions[i].x, segmentPositions[i].y, segR, 0, Math.PI * 2)
    ctx.fillStyle = i % 2 === 0 ? '#4caf50' : '#388e3c'
    ctx.fill()
  }

  // --- Head ---
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)

  // Head glow
  ctx.shadowColor = '#81c784'
  ctx.shadowBlur = radius * 0.6
  ctx.beginPath()
  ctx.ellipse(radius * 0.15, 0, radius * 0.75, radius * 0.58, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#4caf50'
  ctx.fill()
  ctx.shadowBlur = 0

  // Eyes (in local rotated space: +X = forward, Y = sides)
  const eyeFwd = radius * 0.28
  const eyeSide = radius * 0.40
  const eyeR = radius * 0.18
  const pupilR = eyeR * 0.55

  ctx.fillStyle = '#ffffff'
  ctx.beginPath(); ctx.arc(eyeFwd, -eyeSide, eyeR, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#1a3300'
  ctx.beginPath(); ctx.arc(eyeFwd + 1, -eyeSide, pupilR, 0, Math.PI * 2); ctx.fill()

  ctx.fillStyle = '#ffffff'
  ctx.beginPath(); ctx.arc(eyeFwd, eyeSide, eyeR, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = '#1a3300'
  ctx.beginPath(); ctx.arc(eyeFwd + 1, eyeSide, pupilR, 0, Math.PI * 2); ctx.fill()

  // Forked tongue
  const tongueBase = radius * 0.75
  const tongueLen = radius * 0.55
  const forkLen = radius * 0.22
  const forkSpread = radius * 0.18
  const flicker = Math.sin(time * 8) * radius * 0.07

  ctx.strokeStyle = '#e53935'
  ctx.lineWidth = radius * 0.08
  ctx.lineCap = 'round'

  const tipX = tongueBase + tongueLen + flicker
  ctx.beginPath(); ctx.moveTo(tongueBase, 0); ctx.lineTo(tipX, 0); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(tipX, 0); ctx.lineTo(tipX + forkLen, -forkSpread); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(tipX, 0); ctx.lineTo(tipX + forkLen, forkSpread); ctx.stroke()

  ctx.restore()
}

// ─── Astronaut helpers ────────────────────────────────────────────────────────

function drawAstronaut(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  // Body (white oval suit)
  ctx.beginPath()
  ctx.ellipse(x, y + r * 0.12, r * 0.38, r * 0.46, 0, 0, Math.PI * 2)
  ctx.fillStyle = '#f0f0f0'
  ctx.shadowColor = 'rgba(200, 220, 255, 0.6)'
  ctx.shadowBlur = r * 0.5
  ctx.fill()
  ctx.shadowBlur = 0

  // Helmet (white circle)
  ctx.beginPath()
  ctx.arc(x, y - r * 0.28, r * 0.42, 0, Math.PI * 2)
  ctx.fillStyle = '#ffffff'
  ctx.shadowColor = 'rgba(200, 220, 255, 0.8)'
  ctx.shadowBlur = r * 0.6
  ctx.fill()
  ctx.shadowBlur = 0

  // Visor (golden rectangle)
  const vw = r * 0.46
  const vh = r * 0.28
  ctx.fillStyle = '#ffd54f'
  ctx.beginPath()
  ctx.roundRect(x - vw / 2, y - r * 0.28 - vh / 2, vw, vh, r * 0.08)
  ctx.fill()

  // Oxygen pack (grey rectangle on left side)
  ctx.fillStyle = '#bdbdbd'
  ctx.beginPath()
  ctx.roundRect(x - r * 0.52, y - r * 0.1, r * 0.16, r * 0.38, r * 0.04)
  ctx.fill()
}

function drawTether(
  ctx: CanvasRenderingContext2D,
  x1: number, y1: number,
  x2: number, y2: number,
  time: number,
  idx: number,
): void {
  const mx = (x1 + x2) / 2
  const my = (y1 + y2) / 2
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len < 1) return
  // Perpendicular unit vector for wave offset
  const nx = -dy / len
  const ny = dx / len
  const wave = Math.sin(time * 2.5 + idx * 0.9) * Math.min(len * 0.15, 6)

  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.quadraticCurveTo(mx + nx * wave, my + ny * wave, x2, y2)
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'
  ctx.lineWidth = 1.5
  ctx.lineCap = 'round'
  ctx.stroke()
}

// ─── Rocket (sleep/night) ─────────────────────────────────────────────────────

function drawRocket(ctx: CanvasRenderingContext2D, opts: BlobOptions): void {
  const { x, y, radius, time, angle, segmentPositions = [], finishProgress = -1 } = opts
  const bhl = radius * 1.6   // body half-length: nose to base
  const bhr = radius * 0.5   // body half-width (capsule radius)

  // --- Compute effective astronaut positions (with optional return animation) ---
  const total = segmentPositions.length
  let effectivePositions: Array<{ x: number; y: number }> = segmentPositions.map((pos, i) => {
    if (finishProgress < 0 || total === 0) return pos
    // Stagger: nearest astronaut (i=0) starts returning first
    const delay = total > 1 ? (i / (total - 1)) * 0.5 : 0
    const t = Math.max(0, Math.min(1, (finishProgress - delay) / 0.5))
    return { x: pos.x + (x - pos.x) * t, y: pos.y + (y - pos.y) * t }
  })
  if (finishProgress >= 0) {
    effectivePositions = effectivePositions.filter((_, i) => {
      const delay = total > 1 ? (i / (total - 1)) * 0.5 : 0
      const t = Math.max(0, Math.min(1, (finishProgress - delay) / 0.5))
      return t < 0.95  // hide once reached rocket
    })
  }

  // Tether attaches to the rear of the rocket (in world space)
  const attachX = x - Math.cos(angle) * bhl
  const attachY = y - Math.sin(angle) * bhl

  // --- Draw tethers ---
  if (effectivePositions.length > 0) {
    drawTether(ctx, attachX, attachY, effectivePositions[0].x, effectivePositions[0].y, time, 0)
    for (let i = 1; i < effectivePositions.length; i++) {
      drawTether(ctx,
        effectivePositions[i - 1].x, effectivePositions[i - 1].y,
        effectivePositions[i].x, effectivePositions[i].y,
        time, i)
    }
  }

  // --- Draw astronauts (far → near so nearest is on top) ---
  for (let i = effectivePositions.length - 1; i >= 0; i--) {
    drawAstronaut(ctx, effectivePositions[i].x, effectivePositions[i].y, radius * 0.55)
  }

  // --- Draw rocket (in local rotated space) ---
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(angle)

  // --- Exhaust flame (behind body) ---
  const flameLen = radius * (0.7 + 0.4 * Math.sin(time * 18))
  ctx.shadowColor = 'rgba(255, 140, 0, 0.7)'
  ctx.shadowBlur = radius * 0.8
  const flameGrad = ctx.createLinearGradient(-bhl, 0, -bhl - flameLen, 0)
  flameGrad.addColorStop(0, 'rgba(255, 220, 50, 0.95)')
  flameGrad.addColorStop(0.35, 'rgba(255, 110, 20, 0.85)')
  flameGrad.addColorStop(1, 'rgba(255, 60, 0, 0)')
  ctx.beginPath()
  ctx.moveTo(-bhl, 0)
  ctx.lineTo(-bhl - flameLen, 0)
  ctx.strokeStyle = flameGrad
  ctx.lineWidth = bhr * 1.3
  ctx.lineCap = 'round'
  ctx.stroke()
  ctx.shadowBlur = 0

  // --- Fins ---
  ctx.fillStyle = '#cc0000'
  ctx.beginPath()
  ctx.moveTo(-bhl * 0.55, -bhr)
  ctx.lineTo(-bhl, -bhr * 2.2)
  ctx.lineTo(-bhl, -bhr * 0.1)
  ctx.closePath()
  ctx.fill()
  ctx.beginPath()
  ctx.moveTo(-bhl * 0.55, bhr)
  ctx.lineTo(-bhl, bhr * 2.2)
  ctx.lineTo(-bhl, bhr * 0.1)
  ctx.closePath()
  ctx.fill()

  // --- Body: white/grey capsule ---
  ctx.fillStyle = '#f5f5f5'
  ctx.beginPath()
  ctx.rect(-bhl, -bhr, bhl * 2, bhr * 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(bhl, 0, bhr, -Math.PI / 2, Math.PI / 2)
  ctx.fill()
  ctx.beginPath()
  ctx.arc(-bhl, 0, bhr, Math.PI / 2, -Math.PI / 2)
  ctx.fill()

  // --- Red nose cone ---
  ctx.fillStyle = '#e53935'
  ctx.beginPath()
  ctx.arc(bhl, 0, bhr, -Math.PI / 2, Math.PI / 2)
  ctx.lineTo(bhl * 0.38, -bhr)
  ctx.lineTo(bhl * 0.38, bhr)
  ctx.closePath()
  ctx.fill()

  // --- Porthole window ---
  ctx.fillStyle = '#b3e5fc'
  ctx.beginPath()
  ctx.arc(0, 0, bhr * 0.38, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#78909c'
  ctx.lineWidth = 1.5
  ctx.stroke()

  ctx.restore()
}
