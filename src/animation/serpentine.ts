export interface Waypoint {
  x: number
  y: number
}

export interface PathData {
  waypoints: Waypoint[]
  totalLength: number
  cumulativeLengths: number[]
}

export interface PositionOnPath {
  x: number
  y: number
  angle: number // radians, direction of travel
}

// ─── Build ────────────────────────────────────────────────────────────────────

export function buildSerpentine(W: number, H: number): PathData {
  const marginX = 50
  const marginY = 30
  const usableH = H - 2 * marginY
  const minRowH = 80
  const numRows = Math.max(2, Math.floor(usableH / minRowH))
  const rowH = usableH / numRows

  const waypoints: Waypoint[] = []

  for (let row = 0; row < numRows; row++) {
    const y = marginY + row * rowH + rowH * 0.3 // vertical center of row
    const goRight = row % 2 === 0

    if (row === 0) {
      // Start point (left or right depending on direction)
      waypoints.push({ x: goRight ? marginX : W - marginX, y })
    }

    // End of horizontal segment
    waypoints.push({ x: goRight ? W - marginX : marginX, y })

    // Drop to next row (small vertical connector)
    if (row < numRows - 1) {
      const nextY = marginY + (row + 1) * rowH + rowH * 0.3
      const xAtTurn = goRight ? W - marginX : marginX
      // two points for the drop: stay at same x, go down
      waypoints.push({ x: xAtTurn, y: nextY })
    }
  }

  return buildPathData(waypoints)
}

function buildPathData(waypoints: Waypoint[]): PathData {
  const cumulativeLengths: number[] = [0]
  let total = 0
  for (let i = 1; i < waypoints.length; i++) {
    const dx = waypoints[i].x - waypoints[i - 1].x
    const dy = waypoints[i].y - waypoints[i - 1].y
    total += Math.sqrt(dx * dx + dy * dy)
    cumulativeLengths.push(total)
  }
  return { waypoints, totalLength: total, cumulativeLengths }
}

// ─── Query ────────────────────────────────────────────────────────────────────

export function getPositionOnPath(progress: number, path: PathData): PositionOnPath {
  const p = Math.max(0, Math.min(1, progress))
  const targetDist = p * path.totalLength

  // binary search
  let lo = 0
  let hi = path.cumulativeLengths.length - 1
  while (lo < hi - 1) {
    const mid = (lo + hi) >> 1
    if (path.cumulativeLengths[mid] <= targetDist) lo = mid
    else hi = mid
  }

  const segStart = path.cumulativeLengths[lo]
  const segEnd = path.cumulativeLengths[hi]
  const segLen = segEnd - segStart

  const t = segLen === 0 ? 0 : (targetDist - segStart) / segLen

  const a = path.waypoints[lo]
  const b = path.waypoints[hi]

  const x = a.x + (b.x - a.x) * t
  const y = a.y + (b.y - a.y) * t
  const angle = Math.atan2(b.y - a.y, b.x - a.x)

  return { x, y, angle }
}

// ─── Object positions evenly distributed ─────────────────────────────────────

export function getObjectPositions(path: PathData, count: number): Array<{ x: number; y: number }> {
  const positions: Array<{ x: number; y: number }> = []
  for (let i = 0; i < count; i++) {
    // distribute from 1/count to 1.0 (last object is at the end)
    const progress = (i + 1) / (count + 1)
    const pos = getPositionOnPath(progress, path)
    positions.push({ x: pos.x, y: pos.y })
  }
  return positions
}

// ─── Object positions at fixed pixel spacing ──────────────────────────────────

export function getObjectPositionsSpaced(
  path: PathData,
  spacingPx: number,
): Array<{ x: number; y: number }> {
  const positions: Array<{ x: number; y: number }> = []
  let dist = spacingPx
  while (dist <= path.totalLength) {
    const pos = getPositionOnPath(dist / path.totalLength, path)
    positions.push({ x: pos.x, y: pos.y })
    dist += spacingPx
  }
  return positions
}
