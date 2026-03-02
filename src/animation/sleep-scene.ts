// ─── Sleep scene: stars, moon, background rockets, shooting stars ─────────────

interface Star { x: number; y: number; r: number; freq: number; phase: number }
interface BgRocket { x: number; y: number; speed: number; scale: number; angle: number }
interface ShootingStar { x: number; y: number; vx: number; vy: number; life: number; maxLife: number }

let stars: Star[] = []
let bgRockets: BgRocket[] = []
let shootingStars: ShootingStar[] = []
let sceneW = 0
let sceneH = 0

export function initSleepScene(W: number, H: number): void {
  sceneW = W
  sceneH = H

  stars = Array.from({ length: 32 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H * 0.75,
    r: Math.random() * 2 + 1,
    freq: Math.random() * 0.6 + 0.3,
    phase: Math.random() * Math.PI * 2,
  }))

  bgRockets = [
    { x: W * 0.15, y: H * 0.65, speed: 55, scale: 0.28, angle: -0.85 },
    { x: W * 0.40, y: H * 0.50, speed: 32, scale: 0.20, angle: -0.55 },
    { x: W * 0.70, y: H * 0.30, speed: 48, scale: 0.35, angle: -0.72 },
    { x: W * 0.55, y: H * 0.80, speed: 22, scale: 0.16, angle: -0.38 },
    { x: W * 0.85, y: H * 0.60, speed: 60, scale: 0.40, angle: -1.00 },
    { x: W * 0.25, y: H * 0.20, speed: 38, scale: 0.24, angle: -0.62 },
  ]

  shootingStars = Array.from({ length: 3 }, () => ({
    x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 0.4,
  }))
}

export function drawSleepScene(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  time: number,
  reducedMotion: boolean,
): void {
  // Background gradient
  const grad = ctx.createRadialGradient(W * 0.5, H * 0.4, 0, W * 0.5, H * 0.4, Math.max(W, H))
  grad.addColorStop(0, '#1a1040')
  grad.addColorStop(0.6, '#120e38')
  grad.addColorStop(1, '#0a0a1e')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Moon (top right)
  drawCrescentMoon(ctx, W * 0.84, H * 0.13, 34, time, reducedMotion)

  // Stars
  stars.forEach(s => {
    const opacity = reducedMotion
      ? 0.8
      : 0.4 + 0.6 * Math.pow(Math.sin(time * s.freq + s.phase) * 0.5 + 0.5, 2)
    ctx.save()
    ctx.globalAlpha = opacity
    ctx.fillStyle = '#ffffff'
    ctx.beginPath()
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  })

  // Background rockets
  bgRockets.forEach(r => drawBgRocket(ctx, r, time))

  // Shooting stars (only when motion enabled)
  if (!reducedMotion) {
    shootingStars.forEach(ss => {
      if (ss.life <= 0) return
      const alpha = (ss.life / ss.maxLife) * 0.9
      const spd = Math.hypot(ss.vx, ss.vy)
      const nx = ss.vx / spd
      const ny = ss.vy / spd
      const len = 55 + (1 - ss.life / ss.maxLife) * 30
      ctx.save()
      const tailGrad = ctx.createLinearGradient(ss.x, ss.y, ss.x - nx * len, ss.y - ny * len)
      tailGrad.addColorStop(0, `rgba(255,255,220,${alpha})`)
      tailGrad.addColorStop(1, 'rgba(255,255,220,0)')
      ctx.strokeStyle = tailGrad
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.moveTo(ss.x, ss.y)
      ctx.lineTo(ss.x - nx * len, ss.y - ny * len)
      ctx.stroke()
      ctx.restore()
    })
  }
}

// Updated version that uses delta time
export function updateSleepScene(dt: number): void {
  // Background rockets
  bgRockets.forEach(r => {
    r.x += Math.cos(r.angle) * r.speed * dt
    r.y += Math.sin(r.angle) * r.speed * dt
    const m = 80
    if (r.x < -m) {
      r.x = sceneW + m; r.y = Math.random() * sceneH
    } else if (r.x > sceneW + m) {
      r.x = -m; r.y = Math.random() * sceneH
    } else if (r.y < -m) {
      r.y = sceneH + m; r.x = Math.random() * sceneW
    } else if (r.y > sceneH + m) {
      r.y = -m; r.x = Math.random() * sceneW
    }
  })

  // Shooting stars
  shootingStars.forEach(ss => {
    if (ss.life > 0) {
      ss.x += ss.vx * dt
      ss.y += ss.vy * dt
      ss.life -= dt
    } else {
      // Respawn at random position in upper half
      ss.x = Math.random() * sceneW
      ss.y = Math.random() * sceneH * 0.5
      const speed = 600 + Math.random() * 400
      const a = Math.PI * 0.06 + Math.random() * 0.14  // shallow diagonal
      ss.vx = Math.cos(a) * speed
      ss.vy = Math.sin(a) * speed
      ss.maxLife = 0.25 + Math.random() * 0.3
      ss.life = ss.maxLife
    }
  })
}

function drawCrescentMoon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  time: number,
  reducedMotion: boolean,
): void {
  ctx.save()
  const glow = reducedMotion ? 20 : 16 + 8 * Math.sin(time * 0.5)
  ctx.shadowColor = '#ffe08a'
  ctx.shadowBlur = glow

  // Clip to moon circle then draw crescent via dark overlay (no destination-out)
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.clip()

  ctx.fillStyle = '#ffe08a'
  ctx.fillRect(x - r - 2, y - r - 2, r * 2 + 4, r * 2 + 4)

  ctx.shadowBlur = 0
  // Shadow-circle creates crescent shape (dark overlay matching sky)
  ctx.fillStyle = '#0d0a2a'
  ctx.beginPath()
  ctx.arc(x + r * 0.4, y - r * 0.2, r * 0.75, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}

function drawBgRocket(ctx: CanvasRenderingContext2D, r: BgRocket, time: number): void {
  const bhl = sceneH * r.scale * 0.5
  const bhr = bhl * 0.32

  ctx.save()
  ctx.translate(r.x, r.y)
  ctx.rotate(r.angle)
  ctx.globalAlpha = 0.30 + 0.12 * Math.sin(time * 1.2 + r.x * 0.01)

  // Exhaust trail (gradient line)
  const tLen = bhl * (1.8 + 0.6 * Math.sin(time * 6 + r.y * 0.02))
  const tg = ctx.createLinearGradient(-bhl, 0, -bhl - tLen, 0)
  tg.addColorStop(0, 'rgba(255,160,30,0.85)')
  tg.addColorStop(0.5, 'rgba(255,80,10,0.4)')
  tg.addColorStop(1, 'rgba(255,60,0,0)')
  ctx.beginPath()
  ctx.moveTo(-bhl, 0)
  ctx.lineTo(-bhl - tLen, 0)
  ctx.strokeStyle = tg
  ctx.lineWidth = bhr * 1.4
  ctx.lineCap = 'round'
  ctx.stroke()

  // Fins (top and bottom)
  ctx.fillStyle = '#b71c1c'
  for (const sy of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(-bhl * 0.55, bhr * sy)
    ctx.lineTo(-bhl, bhr * 2.0 * sy)
    ctx.lineTo(-bhl, bhr * 0.1 * sy)
    ctx.closePath()
    ctx.fill()
  }

  // Body
  ctx.fillStyle = '#eeeeee'
  ctx.beginPath()
  ctx.rect(-bhl, -bhr, bhl * 2, bhr * 2)
  ctx.fill()
  // Nose cap
  ctx.beginPath()
  ctx.arc(bhl, 0, bhr, -Math.PI / 2, Math.PI / 2)
  ctx.fill()
  // Red nose cone
  ctx.fillStyle = '#c62828'
  ctx.beginPath()
  ctx.arc(bhl, 0, bhr, -Math.PI / 2, Math.PI / 2)
  ctx.lineTo(bhl * 0.4, -bhr)
  ctx.lineTo(bhl * 0.4, bhr)
  ctx.closePath()
  ctx.fill()

  // Porthole
  ctx.fillStyle = '#90caf9'
  ctx.beginPath()
  ctx.arc(0, 0, bhr * 0.42, 0, Math.PI * 2)
  ctx.fill()

  ctx.restore()
}
