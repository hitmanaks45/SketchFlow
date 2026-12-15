import { MAX_POINTS, MIN_POINT_DISTANCE } from '../constants.js'
import { distance, dragBox, isLongEnoughShape, snapAngle } from './geometry.js'

export function createId() {
  if (globalThis.crypto?.randomUUID) return crypto.randomUUID()
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export function isFreehandType(type) {
  return type === 'freehand' || type === 'eraser'
}

/** Build the element that exists at the moment the pointer goes down. */
export function createElement(tool, color, size, point) {
  const id = createId()
  if (tool === 'text') {
    return { id, type: tool, color, size, x: point.x, y: point.y, text: '' }
  }
  if (isFreehandType(tool)) {
    return {
      id,
      type: tool,
      color,
      size,
      points: [{ x: point.x, y: point.y }],
    }
  }

  return {
    id,
    type: tool,
    color,
    size,
    x1: point.x,
    y1: point.y,
    x2: point.x,
    y2: point.y,
  }
}

/**
 * History must not keep the draft array. The draft is mutated on pointermove
 * for speed; the committed element gets its own point objects.
 */
export function cloneElement(element) {
  if (element.points) {
    return {
      ...element,
      points: element.points.map((point) => ({ x: point.x, y: point.y })),
    }
  }
  return { ...element }
}

export function hasVisibleSize(element) {
  if (!element) return false
  if (element.type === 'text') return typeof element.text === 'string' && element.text.trim().length > 0
  if (isFreehandType(element.type)) return Array.isArray(element.points) && element.points.length > 0
  return isLongEnoughShape(element)
}

/**
 * Mutates the draft on purpose. It lives in a ref, not in React state, so
 * copying thousands of freehand points on every move would be wasted work.
 * Returns false when the pointer has not moved enough to record.
 */
export function updateDraft(draft, point, shiftKey) {
  if (isFreehandType(draft.type)) {
    if (shiftKey) {
      draft.points = [draft.points[0], point]
      return true
    }

    if (draft.points.length >= MAX_POINTS) return false

    const last = draft.points[draft.points.length - 1]
    if (last && distance(last.x, last.y, point.x, point.y) < MIN_POINT_DISTANCE) return false

    draft.points.push(point)
    return true
  }

  let x2 = point.x
  let y2 = point.y

  if (shiftKey && (draft.type === 'line' || draft.type === 'arrow')) {
    const snapped = snapAngle(draft.x1, draft.y1, x2, y2)
    x2 = Math.round(snapped.x * 100) / 100
    y2 = Math.round(snapped.y * 100) / 100
  }

  if (shiftKey && (draft.type === 'rect' || draft.type === 'triangle')) {
    const box = dragBox(draft.x1, draft.y1, x2, y2, true)
    x2 = Math.round(box.x2 * 100) / 100
    y2 = Math.round(box.y2 * 100) / 100
  }

  if (draft.x2 === x2 && draft.y2 === y2) return false
  draft.x2 = x2
  draft.y2 = y2
  return true
}
