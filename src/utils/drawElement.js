import { circleFromDrag } from './geometry.js'

/**
 * Draw one element in CSS pixels. The caller sets the device-pixel-ratio
 * transform and clears the board before walking the scene.
 *
 * Eraser strokes use destination-out, so they punch transparent holes through
 * whatever was drawn earlier in the list. The page background shows through.
 * The stroke must be opaque: a transparent ink color would erase nothing.
 */
export function drawElement(ctx, element) {
  if (!element) return

  ctx.save()
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  ctx.lineWidth = element.size || 1

  if (element.type === 'eraser') {
    ctx.globalCompositeOperation = 'destination-out'
    ctx.strokeStyle = '#000000'
    ctx.fillStyle = '#000000'
  } else {
    ctx.globalCompositeOperation = 'source-over'
    ctx.strokeStyle = element.color || '#1e1e1e'
    ctx.fillStyle = element.color || '#1e1e1e'
  }

  switch (element.type) {
    case 'freehand':
    case 'eraser':
      strokeFreehand(ctx, element.points)
      break
    case 'line':
      strokeLine(ctx, element.x1, element.y1, element.x2, element.y2)
      break
    case 'arrow':
      strokeArrow(ctx, element)
      break
    case 'rect':
      strokeRect(ctx, element)
      break
    case 'circle':
      strokeCircle(ctx, element)
      break
    case 'triangle':
      strokeTriangle(ctx, element)
      break
    case 'text':
      drawText(ctx, element)
      break
    default:
      break
  }

  ctx.restore()
}

function drawText(ctx, element) {
  if (!element.text || !Number.isFinite(element.x) || !Number.isFinite(element.y)) return
  ctx.globalCompositeOperation = 'source-over'
  ctx.fillStyle = element.color || '#1e1e1e'
  ctx.font = `${Math.max(12, element.size * 4)}px "Segoe UI", system-ui, sans-serif`
  ctx.textBaseline = 'top'
  const lines = element.text.split('\n')
  const lineHeight = Math.max(12, element.size * 4) * 1.25
  lines.forEach((line, index) => ctx.fillText(line, element.x, element.y + index * lineHeight))
}

export function drawScene(ctx, elements, draft) {
  for (let index = 0; index < elements.length; index += 1) {
    drawElement(ctx, elements[index])
  }
  if (draft) drawElement(ctx, draft)
}

/**
 * Quadratic curves through midpoints keep a freehand stroke smooth without
 * adding a geometry library. Two points fall back to a straight segment, and
 * one point is a dot so a click still leaves a mark.
 */
function strokeFreehand(ctx, points) {
  if (!points || points.length === 0) return

  if (points.length === 1) {
    ctx.beginPath()
    ctx.arc(points[0].x, points[0].y, Math.max(ctx.lineWidth / 2, 0.5), 0, Math.PI * 2)
    ctx.fill()
    return
  }

  ctx.beginPath()
  ctx.moveTo(points[0].x, points[0].y)

  if (points.length === 2) {
    ctx.lineTo(points[1].x, points[1].y)
    ctx.stroke()
    return
  }

  for (let index = 1; index < points.length - 1; index += 1) {
    const current = points[index]
    const next = points[index + 1]
    const midX = (current.x + next.x) / 2
    const midY = (current.y + next.y) / 2
    ctx.quadraticCurveTo(current.x, current.y, midX, midY)
  }

  const last = points[points.length - 1]
  ctx.lineTo(last.x, last.y)
  ctx.stroke()
}

function strokeLine(ctx, x1, y1, x2, y2) {
  if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2)) return
  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(x2, y2)
  ctx.stroke()
}

function strokeArrow(ctx, element) {
  const { x1, y1, x2, y2, size } = element
  if (!Number.isFinite(x1) || !Number.isFinite(y1) || !Number.isFinite(x2) || !Number.isFinite(y2)) return

  const dx = x2 - x1
  const dy = y2 - y1
  const length = Math.hypot(dx, dy)
  if (length < 1) return

  const angle = Math.atan2(dy, dx)
  const headLength = Math.min(18 + (size || 1) * 3, length)
  const baseX = x2 - Math.cos(angle) * headLength * 0.72
  const baseY = y2 - Math.sin(angle) * headLength * 0.72

  ctx.beginPath()
  ctx.moveTo(x1, y1)
  ctx.lineTo(baseX, baseY)
  ctx.stroke()

  ctx.beginPath()
  ctx.moveTo(x2, y2)
  ctx.lineTo(
    x2 - headLength * Math.cos(angle - Math.PI / 7),
    y2 - headLength * Math.sin(angle - Math.PI / 7),
  )
  ctx.lineTo(
    x2 - headLength * Math.cos(angle + Math.PI / 7),
    y2 - headLength * Math.sin(angle + Math.PI / 7),
  )
  ctx.closePath()
  ctx.fill()
}

function strokeRect(ctx, element) {
  const x = Math.min(element.x1, element.x2)
  const y = Math.min(element.y1, element.y2)
  const width = Math.abs(element.x2 - element.x1)
  const height = Math.abs(element.y2 - element.y1)
  if (width < 1 && height < 1) return
  ctx.strokeRect(x, y, width, height)
}

function strokeCircle(ctx, element) {
  const { cx, cy, r } = circleFromDrag(element.x1, element.y1, element.x2, element.y2)
  if (r < 0.5) return
  ctx.beginPath()
  ctx.arc(cx, cy, r, 0, Math.PI * 2)
  ctx.stroke()
}

function strokeTriangle(ctx, element) {
  const left = Math.min(element.x1, element.x2)
  const right = Math.max(element.x1, element.x2)
  const top = Math.min(element.y1, element.y2)
  const bottom = Math.max(element.y1, element.y2)
  if (right - left < 1 && bottom - top < 1) return

  ctx.beginPath()
  ctx.moveTo((left + right) / 2, top)
  ctx.lineTo(right, bottom)
  ctx.lineTo(left, bottom)
  ctx.closePath()
  ctx.stroke()
}
