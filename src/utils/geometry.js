import { MIN_SHAPE_DISTANCE } from '../constants.js'

/** Distance from the drag start to the pointer. */
export function distance(x1, y1, x2, y2) {
  return Math.hypot(x2 - x1, y2 - y1)
}

/**
 * Hold Shift to force a square (or a square bounding box for a triangle).
 * The shape keeps growing toward the pointer, including into negative deltas.
 */
export function dragBox(x1, y1, x2, y2, constrain) {
  if (!constrain) return { x1, y1, x2, y2 }

  const dx = x2 - x1
  const dy = y2 - y1
  const side = Math.max(Math.abs(dx), Math.abs(dy))
  const signX = dx < 0 ? -1 : 1
  const signY = dy < 0 ? -1 : 1

  return {
    x1,
    y1,
    x2: x1 + signX * side,
    y2: y1 + signY * side,
  }
}

/**
 * Snap a line or arrow to the nearest 45 degrees while preserving its length.
 * That keeps Shift-drag predictable: a nearly horizontal stroke becomes horizontal.
 */
export function snapAngle(x1, y1, x2, y2) {
  const dx = x2 - x1
  const dy = y2 - y1
  const length = Math.hypot(dx, dy)
  if (length === 0) return { x: x2, y: y2 }

  const step = Math.PI / 4
  const snapped = Math.round(Math.atan2(dy, dx) / step) * step
  return {
    x: x1 + Math.cos(snapped) * length,
    y: y1 + Math.sin(snapped) * length,
  }
}

/**
 * A circle, not an ellipse: the diameter is the smaller side of the drag box,
 * anchored at the corner where the pointer went down.
 */
export function circleFromDrag(x1, y1, x2, y2) {
  const dx = x2 - x1
  const dy = y2 - y1
  const diameter = Math.min(Math.abs(dx), Math.abs(dy))
  const signX = dx < 0 ? -1 : 1
  const signY = dy < 0 ? -1 : 1

  return {
    cx: x1 + (signX * diameter) / 2,
    cy: y1 + (signY * diameter) / 2,
    r: diameter / 2,
  }
}

export function isLongEnoughShape(element) {
  return distance(element.x1, element.y1, element.x2, element.y2) >= MIN_SHAPE_DISTANCE
}
