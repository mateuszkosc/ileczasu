// ─── School scene: sun, bus, pencils ─────────────────────────────────────────

interface FloatingPencil {
  x: number
  y: number
  angle: number
  speed: number
  rotSpeed: number
  rotation: number
}

let pencils: FloatingPencil[] = []
let busX = 0
let sceneW = 0
let sceneH = 0

export function initSchoolScene(W: number, H: number): void {
  sceneW = W
  sceneH = H
  busX = W + 120

  pencils = Array.from({ length: 4 }, (_, i) => ({
    x: Math.random() * W,
    y: Math.random() * H * 0.6 + H * 0.1,
    angle: Math.random() * Math.PI * 2,
    speed: 15 + i * 8,
    rotSpeed: (Math.random() - 0.5) * 1.5,
    rotation: Math.random() * Math.PI,
  }))
}

export function updateSchoolScene(dt: number): void {
  // Bus moves left to right, resets
  busX += 60 * dt
  if (busX > sceneW + 150) busX = -150

  // Pencils drift downward and rotate
  pencils.forEach(p => {
    p.y += p.speed * dt
    p.rotation += p.rotSpeed * dt
    if (p.y > sceneH + 50) {
      p.y = -50
      p.x = Math.random() * sceneW
    }
  })
}

export function drawSchoolScene(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  time: number,
  reducedMotion: boolean,
): void {
  // Background gradient (sky)
  const grad = ctx.createLinearGradient(0, 0, 0, H)
  grad.addColorStop(0, '#87ceeb')
  grad.addColorStop(0.5, '#ffe082')
  grad.addColorStop(1, '#fff9e6')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)

  // Sun (top left)
  drawSun(ctx, W * 0.12, H * 0.14, 38, time, reducedMotion)

  // Floating pencils
  if (!reducedMotion) {
    pencils.forEach(p => {
      drawFloatingPencil(ctx, p.x, p.y, p.rotation)
    })
  }

  // Bus
  drawBus(ctx, busX, H * 0.78, 1.0)
}

function drawSun(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  time: number,
  reducedMotion: boolean,
): void {
  ctx.save()
  ctx.shadowColor = '#fffde7'
  ctx.shadowBlur = 28

  // Rays — single path + single stroke to avoid 12 separate shadow operations
  const rays = 12
  const rayLen = r * 0.65
  const rotOffset = reducedMotion ? 0 : time * 0.3
  ctx.strokeStyle = '#ffd54f'
  ctx.lineWidth = 3
  ctx.lineCap = 'round'
  ctx.beginPath()
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2 + rotOffset
    const x1 = x + Math.cos(a) * (r + 6)
    const y1 = y + Math.sin(a) * (r + 6)
    const x2 = x + Math.cos(a) * (r + 6 + rayLen)
    const y2 = y + Math.sin(a) * (r + 6 + rayLen)
    ctx.moveTo(x1, y1)
    ctx.lineTo(x2, y2)
  }
  ctx.stroke()

  // Circle
  ctx.fillStyle = '#ffd740'
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()

  // Smiling face
  ctx.shadowBlur = 0
  ctx.fillStyle = '#e65100'
  ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.15, r * 0.1, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(x + r * 0.3, y - r * 0.15, r * 0.1, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = '#e65100'
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.arc(x, y + r * 0.05, r * 0.3, 0.1, Math.PI - 0.1)
  ctx.stroke()

  ctx.restore()
}

function drawFloatingPencil(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rotation: number,
): void {
  ctx.save()
  ctx.globalAlpha = 0.35
  ctx.translate(x, y)
  ctx.rotate(rotation)
  const w = 7
  const h = 30
  ctx.fillStyle = '#fff176'
  ctx.fillRect(-w / 2, -h / 2, w, h)
  ctx.fillStyle = '#ffca28'
  ctx.beginPath()
  ctx.moveTo(-w / 2, h / 2)
  ctx.lineTo(w / 2, h / 2)
  ctx.lineTo(0, h / 2 + 10)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = '#ef9a9a'
  ctx.fillRect(-w / 2, -h / 2 - 6, w, 6)
  ctx.restore()
}

function drawBus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
): void {
  ctx.save()
  ctx.globalAlpha = 0.45
  ctx.translate(x, y)
  const w = 120 * scale
  const h = 56 * scale
  // body
  ctx.fillStyle = '#ffd740'
  ctx.beginPath()
  ctx.roundRect(-w / 2, -h / 2, w, h, 10 * scale)
  ctx.fill()
  // windows
  ctx.fillStyle = '#b3e5fc'
  for (let i = 0; i < 3; i++) {
    ctx.beginPath()
    ctx.roundRect(-w * 0.35 + i * w * 0.28, -h * 0.3, w * 0.22, h * 0.35, 4)
    ctx.fill()
  }
  // wheels
  ctx.fillStyle = '#424242'
  ctx.beginPath(); ctx.arc(-w * 0.3, h / 2, 13 * scale, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(w * 0.3, h / 2, 13 * scale, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}
