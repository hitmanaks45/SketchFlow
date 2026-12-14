import { MAX_HISTORY } from '../constants.js'

/**
 * Undo and redo are two stacks of scene snapshots.
 *
 * undoStack stores scenes from before each commit, oldest first.
 * redoStack stores scenes we left by undoing.
 * A new commit clears redo, because those futures no longer follow from the
 * scene the user is on. Snapshots are the element arrays themselves. We never
 * mutate an array after it is stored, so stacks can share those references.
 */
export function commitElements(state, nextElements, limit = MAX_HISTORY) {
  return {
    undoStack: [...state.undoStack, state.elements].slice(-limit),
    redoStack: [],
    elements: nextElements,
  }
}

export function undoHistory(state) {
  if (state.undoStack.length === 0) return state

  const previous = state.undoStack[state.undoStack.length - 1]
  return {
    undoStack: state.undoStack.slice(0, -1),
    redoStack: [...state.redoStack, state.elements],
    elements: previous,
  }
}

export function redoHistory(state, limit = MAX_HISTORY) {
  if (state.redoStack.length === 0) return state

  const next = state.redoStack[state.redoStack.length - 1]
  return {
    undoStack: [...state.undoStack, state.elements].slice(-limit),
    redoStack: state.redoStack.slice(0, -1),
    elements: next,
  }
}
