import {
  DEFAULT_COLOR,
  DEFAULT_SIZE,
  GRID_DOT,
  GRID_GAP,
  MAX_ELEMENTS,
  MAX_POINTS,
  MAX_SIZE,
  MIN_SIZE,
  PAPER_COLOR,
  STORAGE_KEY,
  STORAGE_VERSION,
  TOOL_IDS,
} from '../constants.js'
import { createId } from './elements.js'

const HEX_COLOR = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/
const SAFE_ID = /^[a-zA-Z0-9_-]{1,80}$/

const MESSAGES = {
  corrupt: 'Your saved drawing could not be read, so SketchFlow started with a blank canvas.',
  unsupported: 'Saved data is from an unsupported version, so SketchFlow started fresh.',
  partial: 'Some saved shapes were invalid and were skipped.',
  unavailable: 'Saving is unavailable in this browser session.',
  quota: 'Could not save the drawing in this browser.',
}

function defaults(notice = null) {
  return {
    elements: [],
    tool: 'freehand',
    color: DEFAULT_COLOR,
    size: DEFAULT_SIZE,
    theme: 'light',
    notice,
  }
}

function readRaw() {
  try {
    if (!globalThis.localStorage) return { blocked: true }
    return globalThis.localStorage.getItem(STORAGE_KEY)
  } catch (error) {
    console.warn('SketchFlow could not read localStorage', error)
    return { blocked: true }
  }
}

/**
 * localStorage is user-controlled input. Parse it, then copy only known fields
 * into a fresh object. Invalid entries are dropped instead of crashing the app.
 */
export function loadState() {
  const raw = readRaw()
  if (raw && raw.blocked) return defaults(MESSAGES.unavailable)
  if (!raw) return defaults()

  let data
  try {
    data = JSON.parse(raw)
  } catch (error) {
    console.warn('SketchFlow ignored invalid localStorage JSON', error)
    return defaults(MESSAGES.corrupt)
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return defaults(MESSAGES.corrupt)
  }

  if (data.version !== undefined && data.version !== STORAGE_VERSION) {
    return defaults(MESSAGES.unsupported)
  }

  let notice = null
  let elements = []

  if (!Array.isArray(data.elements)) {
    if ('elements' in data) notice = MESSAGES.partial
  } else {
    const sanitized = []
    let trimmed = false
    for (let index = 0; index < data.elements.length && sanitized.length < MAX_ELEMENTS; index += 1) {
      const source = data.elements[index]
      const element = sanitizeElement(source)
      if (!element) continue
      if (element.points && Array.isArray(source.points) && element.points.length !== source.points.length) {
        trimmed = true
      }
      sanitized.push(element)
    }
    if (sanitized.length !== data.elements.length || trimmed) notice = MESSAGES.partial
    elements = sanitized
  }

  return {
    elements,
    tool: TOOL_IDS.includes(data.tool) ? data.tool : 'freehand',
    color: HEX_COLOR.test(data.color) ? data.color : DEFAULT_COLOR,
    size: sanitizeSize(data.size),
    theme: data.theme === 'dark' ? 'dark' : 'light',
    notice,
  }
}

export function sanitizeElement(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  if (!TOOL_IDS.includes(value.type)) return null

  const element = {
    id: typeof value.id === 'string' && SAFE_ID.test(value.id) ? value.id : createId(),
    type: value.type,
    color: HEX_COLOR.test(value.color) ? value.color : DEFAULT_COLOR,
    size: sanitizeSize(value.size),
  }

  if (value.type === 'freehand' || value.type === 'eraser') {
    if (!Array.isArray(value.points)) return null
    const points = []
    for (let index = 0; index < value.points.length && points.length < MAX_POINTS; index += 1) {
      const point = value.points[index]
      if (!point || !Number.isFinite(point.x) || !Number.isFinite(point.y)) continue
      points.push({ x: point.x, y: point.y })
    }
    if (points.length === 0) return null
    return { ...element, points }
  }

  if (value.type === 'text') {
    if (!Number.isFinite(value.x) || !Number.isFinite(value.y) || typeof value.text !== 'string') return null
    if (value.text.length > 10000) return null
    return { ...element, x: value.x, y: value.y, text: value.text }
  }

  const x1 = Number(value.x1)
  const y1 = Number(value.y1)
  const x2 = Number(value.x2)
  const y2 = Number(value.y2)
  if (![x1, y1, x2, y2].every(Number.isFinite)) return null
  return { ...element, x1, y1, x2, y2 }
}

function sanitizeSize(value) {
  const size = Number(value)
  if (!Number.isFinite(size)) return DEFAULT_SIZE
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, size))
}

export function saveState(snapshot) {
  if (!snapshot || !Array.isArray(snapshot.elements)) {
    return { ok: false, message: MESSAGES.quota }
  }

  try {
    const payload = {
      version: STORAGE_VERSION,
      elements: snapshot.elements,
      tool: snapshot.tool,
      color: snapshot.color,
      size: snapshot.size,
      theme: snapshot.theme,
    }
    if (!globalThis.localStorage) throw new Error('localStorage is unavailable')
    globalThis.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    return { ok: true }
  } catch (error) {
    console.warn('SketchFlow could not save', error)
    return { ok: false, message: MESSAGES.quota }
  }
}

export function exportCanvasPng(source) {
  if (!source || source.width === 0 || source.height === 0) {
    return { ok: false, message: 'The canvas is not ready to export yet.' }
  }

  try {
    const copy = document.createElement('canvas')
    copy.width = source.width
    copy.height = source.height
    const ctx = copy.getContext('2d')
    if (!ctx) return { ok: false, message: 'Could not create an export image.' }

    /*
      The live canvas is transparent so eraser holes show the CSS paper.
      A PNG needs its own paper and grid, then the live bitmap copied on top.
      Drawing that on the live canvas would bake the background into later edits.
    */
    ctx.fillStyle = PAPER_COLOR
    ctx.fillRect(0, 0, copy.width, copy.height)
    drawGrid(ctx, source)
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.drawImage(source, 0, 0)

    const url = copy.toDataURL('image/png')
    const link = document.createElement('a')
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
    link.href = url
    link.download = `sketchflow-${stamp}.png`
    link.click()
    return { ok: true }
  } catch (error) {
    console.warn('SketchFlow export failed', error)
    return { ok: false, message: 'Export failed. The drawing may be too large for this browser.' }
  }
}

function drawGrid(ctx, source) {
  const rect = source.getBoundingClientRect()
  if (!rect.width || !rect.height) return

  const dprX = source.width / rect.width
  const dprY = source.height / rect.height
  ctx.setTransform(dprX, 0, 0, dprY, 0, 0)
  ctx.fillStyle = GRID_DOT

  const cssWidth = source.width / dprX
  const cssHeight = source.height / dprY
  for (let x = GRID_GAP / 2; x < cssWidth; x += GRID_GAP) {
    for (let y = GRID_GAP / 2; y < cssHeight; y += GRID_GAP) {
      ctx.fillRect(x, y, 1.4, 1.4)
    }
  }
}
