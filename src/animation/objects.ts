// ─── Individual icon drawers ──────────────────────────────────────────────────

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color = '#ffe566'): void {
  const spikes = 5
  const outerR = r
  const innerR = r * 0.42
  ctx.beginPath()
  for (let i = 0; i < spikes * 2; i++) {
    const rad = (i * Math.PI) / spikes - Math.PI / 2
    const ro = i % 2 === 0 ? outerR : innerR
    const px = x + Math.cos(rad) * ro
    const py = y + Math.sin(rad) * ro
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fillStyle = color
  ctx.fill()
}

function drawMoon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save()
  // Clip to moon circle, then draw crescent via dark overlay
  ctx.beginPath()
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = '#ffd966'
  ctx.fillRect(x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2)
  // Dark shadow-circle to create crescent (color matches sleep scene bg)
  ctx.fillStyle = '#120e38'
  ctx.beginPath()
  ctx.arc(x + r * 0.38, y - r * 0.18, r * 0.72, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function drawCloud(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.fillStyle = '#e8eaf6'
  const s = r * 0.55
  ctx.beginPath(); ctx.arc(x, y, s, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(x + s * 1.0, y + s * 0.2, s * 0.8, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(x - s * 0.9, y + s * 0.25, s * 0.7, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(x + s * 0.1, y + s * 0.6, s * 0.7, 0, Math.PI * 2); ctx.fill()
}

function drawPencil(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(-Math.PI / 4)
  const w = r * 0.35
  const h = r * 1.6
  ctx.shadowColor = 'rgba(0,0,0,0.2)'
  ctx.shadowBlur = 4
  // body
  ctx.fillStyle = '#f5e642'
  ctx.beginPath()
  ctx.rect(-w / 2, -h / 2, w, h)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.shadowBlur = 0
  // tip
  ctx.fillStyle = '#e0b070'
  ctx.beginPath()
  ctx.moveTo(-w / 2, h / 2)
  ctx.lineTo(w / 2, h / 2)
  ctx.lineTo(0, h / 2 + r * 0.45)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  // eraser
  ctx.fillStyle = '#ff8080'
  ctx.beginPath()
  ctx.rect(-w / 2, -h / 2 - r * 0.2, w, r * 0.2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()
}

function drawBell(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.shadowColor = 'rgba(0,0,0,0.2)'
  ctx.shadowBlur = 4
  ctx.fillStyle = '#e6ac00'
  // dome
  ctx.beginPath()
  ctx.arc(0, 0, r, Math.PI, 0)
  ctx.lineTo(r, r * 0.35)
  ctx.lineTo(-r, r * 0.35)
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.shadowBlur = 0
  // clapper
  ctx.fillStyle = '#b8860b'
  ctx.beginPath()
  ctx.arc(0, r * 0.55, r * 0.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()
}

function drawBus(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save()
  ctx.translate(x, y)
  const w = r * 2.2
  const h = r * 1.3
  ctx.shadowColor = 'rgba(0,0,0,0.2)'
  ctx.shadowBlur = 4
  // body
  ctx.fillStyle = '#ffc107'
  ctx.beginPath()
  ctx.roundRect(-w / 2, -h / 2, w, h, r * 0.22)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.shadowBlur = 0
  // windows
  ctx.fillStyle = '#64b5f6'
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath()
    ctx.roundRect(i * r * 0.6 - r * 0.22, -h / 2 + r * 0.18, r * 0.44, r * 0.4, r * 0.08)
    ctx.fill()
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'
    ctx.lineWidth = 1
    ctx.stroke()
  }
  // wheels
  ctx.fillStyle = '#333'
  ctx.beginPath(); ctx.arc(-w * 0.3, h / 2, r * 0.22, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(w * 0.3, h / 2, r * 0.22, 0, Math.PI * 2); ctx.fill()
  ctx.restore()
}

function drawBackpack(ctx: CanvasRenderingContext2D, x: number, y: number, r: number): void {
  ctx.save()
  ctx.translate(x, y)
  ctx.shadowColor = 'rgba(0,0,0,0.2)'
  ctx.shadowBlur = 4
  // main body
  ctx.fillStyle = '#3f51b5'
  ctx.beginPath()
  ctx.roundRect(-r * 0.7, -r * 0.9, r * 1.4, r * 1.7, r * 0.25)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.shadowBlur = 0
  // front pocket
  ctx.fillStyle = '#303f9f'
  ctx.beginPath()
  ctx.roundRect(-r * 0.5, r * 0.2, r * 1.0, r * 0.6, r * 0.15)
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  // strap loop on top
  ctx.save()
  ctx.strokeStyle = '#3f51b5'
  ctx.lineWidth = r * 0.15
  ctx.beginPath()
  ctx.arc(0, -r * 0.9, r * 0.22, Math.PI, 0)
  ctx.stroke()
  ctx.restore()
  ctx.restore()
}

// ─── Main draw function ───────────────────────────────────────────────────────

export type Theme = 'sleep' | 'school'

const SLEEP_ICONS = [drawStar, drawMoon, drawCloud] as const
const SCHOOL_ICONS = [drawPencil, drawBell, drawBus, drawBackpack] as const

export function drawObjects(
  ctx: CanvasRenderingContext2D,
  positions: Array<{ x: number; y: number }>,
  eaten: boolean[],
  theme: Theme,
  time: number,
): void {
  const icons = theme === 'sleep' ? SLEEP_ICONS : SCHOOL_ICONS

  positions.forEach((pos, i) => {
    if (eaten[i]) return

    const iconFn = icons[i % icons.length]
    const bounce = Math.sin(time * 1.5 + i * 0.9) * 3

    ctx.save()
    ctx.globalAlpha = 0.95
    iconFn(ctx, pos.x, pos.y + bounce, 16)
    ctx.restore()
  })
}
