import { useEffect } from 'react'
import { useSketchStore } from '../store/useSketchStore.js'
import { saveState } from '../utils/storage.js'

const SAVE_DELAY_MS = 250

/**
 * Writes the finished scene after edits settle. Undo stacks, the open dialog,
 * and banner text are session-only, so a change to those fields does not save.
 */
export function useAutosave() {
  useEffect(() => {
    let timer = 0
    let previous = useSketchStore.getState()

    const unsubscribe = useSketchStore.subscribe((state) => {
      const unchanged = state.elements === previous.elements
        && state.tool === previous.tool
        && state.color === previous.color
        && state.size === previous.size
        && state.theme === previous.theme

      previous = state
      if (unchanged) return

      useSketchStore.getState().setSaveStatus('saving')

      const snapshot = {
        elements: state.elements,
        tool: state.tool,
        color: state.color,
        size: state.size,
        theme: state.theme,
      }

      window.clearTimeout(timer)
      timer = window.setTimeout(() => {
        const result = saveState(snapshot)
        const nextError = result.ok ? null : result.message
        useSketchStore.getState().setSaveStatus(result.ok ? 'saved' : 'error')
        if (useSketchStore.getState().saveError !== nextError) {
          useSketchStore.setState({ saveError: nextError })
        }
      }, SAVE_DELAY_MS)
    })

    return () => {
      window.clearTimeout(timer)
      unsubscribe()
    }
  }, [])
}
