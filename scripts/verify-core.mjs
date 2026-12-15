import { MAX_HISTORY } from '../src/constants.js'
import { updateDraft } from '../src/utils/elements.js'
import { circleFromDrag, dragBox, snapAngle } from '../src/utils/geometry.js'
import { commitElements, redoHistory, undoHistory } from '../src/utils/history.js'
import { mapPointerToCanvas } from '../src/utils/pointer.js'
import { loadState, sanitizeElement, saveState } from '../src/utils/storage.js'

const failures = []

function assert(condition, message) {
  if (!condition) failures.push(message)
}

function memoryStorage(options = {}) {
  const items = new Map()
  return {
    getItem(key) {
      return items.has(key) ? items.get(key) : null
    },
    setItem(key, value) {
      if (options.failWrites) throw new Error('QuotaExceededError')
      items.set(key, String(value))
    },
    removeItem(key) {
      items.delete(key)
    },
  }
}

function line(id) {
  return { id, type: 'line', color: '#1e1e1e', size: 4, x1: 0, y1: 0, x2: 20, y2: 10 }
}

const mapped = mapPointerToCanvas(110, 70, { left: 10, top: 20, width: 200, height: 100 }, 400, 200, 2)
assert(mapped.x === 100 && mapped.y === 50, 'maps a 2x bitmap when the CSS box matches the buffer')

const stretched = mapPointerToCanvas(210, 20, { left: 10, top: 20, width: 400, height: 200 }, 200, 100, 2)
assert(stretched.x === 50 && stretched.y === 0, 'corrects coordinates when the canvas is stretched on screen')

const circle = circleFromDrag(0, 0, 100, 40)
assert(circle.r === 20 && circle.cx === 20 && circle.cy === 20, 'circle uses the smaller drag side as its diameter')

const box = dragBox(0, 0, 10, 30, true)
assert(box.x2 === 30 && box.y2 === 30, 'shift-drag makes a square toward the pointer')

const snapped = snapAngle(0, 0, 10, 1)
assert(Math.abs(snapped.y) < 0.001 && Math.abs(snapped.x - 10) < 0.2, 'shift-drag snaps a nearly horizontal line')

const draft = { type: 'line', x1: 0, y1: 0, x2: 0, y2: 0 }
assert(updateDraft(draft, { x: 10, y: 1 }, true), 'shift updates a line draft')
assert(Math.abs(draft.y2) < 0.05, 'line draft stores the snapped endpoint')

let history = { undoStack: [], redoStack: [], elements: [] }
history = commitElements(history, [line('a')])
history = commitElements(history, [line('a'), line('b')])
assert(history.elements.length === 2, 'commit appends through the caller-supplied scene')
const undone = undoHistory(history)
assert(undone.elements.length === 1 && undone.redoStack.length === 1, 'undo restores the previous scene')
const redone = redoHistory(undone)
assert(redone.elements.length === 2 && redone.redoStack.length === 0, 'redo restores the scene that was undone')
const branched = commitElements(undone, [line('c')])
assert(branched.redoStack.length === 0 && branched.elements[0].id === 'c', 'a new commit clears redo')

const emptyHistory = { undoStack: [], redoStack: [], elements: [] }
assert(undoHistory(emptyHistory) === emptyHistory, 'undo with an empty stack returns the same object')
assert(redoHistory(emptyHistory) === emptyHistory, 'redo with an empty stack returns the same object')

let capped = { undoStack: [], redoStack: [], elements: [] }
for (let index = 0; index < 60; index += 1) {
  capped = commitElements(capped, [line(String(index))], MAX_HISTORY)
}
assert(capped.undoStack.length === MAX_HISTORY, 'undo history is capped at MAX_HISTORY')
assert(capped.undoStack[0][0].id === '9', 'the oldest snapshot beyond the cap is dropped')

assert(sanitizeElement({ type: 'nope' }) === null, 'unknown element types are rejected')
assert(sanitizeElement({ type: 'rect', x1: 0, y1: 0, x2: 'bad', y2: 4 }) === null, 'non-finite shape coordinates are rejected')
const savedText = sanitizeElement({ type: 'text', x: 12, y: 24, color: '#1971c2', size: 5, text: 'Board note' })
assert(savedText?.text === 'Board note' && savedText.x === 12, 'valid text elements are restored')
assert(sanitizeElement({ type: 'text', x: 0, y: 0, text: 123 }) === null, 'invalid text payloads are rejected')

const repaired = sanitizeElement({
  type: 'freehand',
  color: 'red; background:url(javascript:)',
  size: 999,
  points: [{ x: 1, y: 2 }, { x: 'no', y: 0 }, { x: 3, y: 4 }],
})
assert(repaired.color === '#1e1e1e', 'unsafe color strings are replaced')
assert(repaired.size === 48, 'brush size is clamped')
assert(repaired.points.length === 2, 'invalid points are removed from an otherwise valid stroke')

globalThis.localStorage = memoryStorage()
localStorage.setItem('sketchflow-state-v1', '{')
assert(loadState().notice.includes('could not be read'), 'corrupt JSON starts a blank canvas')
assert(loadState().elements.length === 0, 'corrupt JSON does not invent shapes')

localStorage.setItem('sketchflow-state-v1', JSON.stringify({
  version: 2,
  elements: [line('kept')],
}))
assert(loadState().elements.length === 0, 'an unsupported schema version is not partially applied')
assert(loadState().notice.includes('unsupported'), 'an unsupported version explains why the board is blank')

localStorage.setItem('sketchflow-state-v1', JSON.stringify({
  version: 1,
  theme: 'dark',
  tool: 'circle',
  color: '#1971c2',
  size: 8,
  elements: [line('ok'), { type: 'wat' }, line('also')],
}))
const partial = loadState()
assert(partial.elements.length === 2 && partial.elements[0].id === 'ok', 'valid shapes are kept when a neighbor is invalid')
assert(partial.notice.includes('invalid'), 'partially invalid saves surface a notice')
assert(partial.theme === 'dark' && partial.tool === 'circle' && partial.size === 8, 'valid preferences are restored')

const saved = saveState({
  elements: [line('saved')],
  tool: 'arrow',
  color: '#2f9e44',
  size: 6,
  theme: 'light',
  undoStack: [line('should-not-persist')],
})
assert(saved.ok, 'saveState writes a snapshot')
const restored = loadState()
assert(restored.elements[0].id === 'saved' && restored.tool === 'arrow', 'round-trip keeps the scene and tool')
const raw = JSON.parse(localStorage.getItem('sketchflow-state-v1'))
assert(!('undoStack' in raw), 'undo history is not written to localStorage')

globalThis.localStorage = memoryStorage({ failWrites: true })
const failed = saveState({ elements: [], tool: 'freehand', color: '#1e1e1e', size: 4, theme: 'light' })
assert(!failed.ok && failed.message.includes('Could not save'), 'a storage exception is returned instead of thrown')

if (failures.length > 0) {
  console.error(`SketchFlow core checks failed (${failures.length})`)
  failures.forEach((message) => console.error(`- ${message}`))
  process.exit(1)
}

console.log('SketchFlow core checks passed')
