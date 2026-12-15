/** localStorage key. Also hardcoded in index.html so the theme can apply before modules load. */
export const STORAGE_KEY = 'sketchflow-state-v1'

export const STORAGE_VERSION = 1

/** Previous scene snapshots kept for undo. Older snapshots are dropped. */
export const MAX_HISTORY = 50

/** Guards against a hostile or accidental localStorage payload freezing the tab. */
export const MAX_ELEMENTS = 5000
export const MAX_POINTS = 10000

export const MIN_SIZE = 1
export const MAX_SIZE = 48
export const DEFAULT_SIZE = 4
export const DEFAULT_COLOR = '#1e1e1e'

/** A drag shorter than this does not create a geometric shape. Dots still work for the pen. */
export const MIN_SHAPE_DISTANCE = 2

/** Freehand samples closer than this are dropped so a stroke stays small. */
export const MIN_POINT_DISTANCE = 1.25

/**
 * The board itself stays this color in both themes.
 * Dark mode changes the chrome, not the paper, so stored ink stays visible.
 */
export const PAPER_COLOR = '#f7f7f5'
export const GRID_GAP = 22
export const GRID_DOT = 'rgba(30, 30, 30, 0.16)'

export const TOOL_LIST = [
  { id: 'freehand', label: 'Freehand', shortcut: 'P' },
  { id: 'eraser', label: 'Eraser', shortcut: 'E' },
  { id: 'line', label: 'Line', shortcut: 'L' },
  { id: 'arrow', label: 'Arrow', shortcut: 'A' },
  { id: 'rect', label: 'Rectangle', shortcut: 'R' },
  { id: 'circle', label: 'Circle', shortcut: 'C' },
  { id: 'triangle', label: 'Triangle', shortcut: 'T' },
  { id: 'text', label: 'Text', shortcut: 'X' },
]

export const TOOL_IDS = TOOL_LIST.map((tool) => tool.id)

export const PALETTE = [
  '#1e1e1e',
  '#e03131',
  '#f08c00',
  '#2f9e44',
  '#1971c2',
  '#7048e8',
  '#ffffff',
]

export const SHORTCUT_HELP = [
  { keys: '[  ]', label: 'Decrease or increase brush size' },
  { keys: 'Shift + drag', label: 'Constrain lines, arrows, rectangles, and triangles' },
  { keys: 'Ctrl/Cmd + Z', label: 'Undo' },
  { keys: 'Ctrl/Cmd + Y', label: 'Redo' },
  { keys: 'Ctrl/Cmd + Shift + Z', label: 'Redo' },
  { keys: 'Ctrl/Cmd + Shift + E', label: 'Export PNG' },
  { keys: 'Ctrl/Cmd + Backspace', label: 'Clear canvas (asks first)' },
  { keys: 'M', label: 'Toggle dark and light mode' },
  { keys: '?', label: 'Open this shortcut list' },
  { keys: 'Esc', label: 'Close a dialog' },
]
