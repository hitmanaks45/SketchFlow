import { create } from 'zustand'
import { MAX_ELEMENTS, MAX_SIZE, MIN_SIZE } from '../constants.js'
import { hasVisibleSize } from '../utils/elements.js'
import { commitElements, redoHistory, undoHistory } from '../utils/history.js'
import { loadState } from '../utils/storage.js'

const saved = loadState()

export const useSketchStore = create((set) => ({
  tool: saved.tool,
  color: saved.color,
  size: saved.size,
  theme: saved.theme,
  elements: saved.elements,
  undoStack: [],
  redoStack: [],
  dialog: null,
  notice: saved.notice,
  saveError: null,
  saveStatus: 'saved',

  setTool: (tool) => set({ tool }),
  setColor: (color) => set({ color }),
  setSize: (size) => set({ size: clampSize(size) }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  openDialog: (dialog) => set({ dialog }),
  closeDialog: () => set({ dialog: null }),
  setNotice: (notice) => set({ notice }),
  dismissNotice: () => set({ notice: null }),
  dismissSaveError: () => set({ saveError: null }),
  setSaveStatus: (saveStatus) => set({ saveStatus }),

  commitElement: (element) => set((state) => {
    if (!hasVisibleSize(element)) return state
    if (state.elements.length >= MAX_ELEMENTS) {
      return { notice: 'This sketch has reached the maximum number of shapes.' }
    }
    return commitElements(state, [...state.elements, element])
  }),

  undo: () => set(undoHistory),
  redo: () => set(redoHistory),

  clearCanvas: () => set((state) => {
    if (state.elements.length === 0) return { dialog: null }
    return { ...commitElements(state, []), dialog: null }
  }),
}))

function clampSize(size) {
  const value = Number(size)
  if (!Number.isFinite(value)) return MIN_SIZE
  return Math.min(MAX_SIZE, Math.max(MIN_SIZE, Math.round(value)))
}
