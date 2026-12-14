import { useEffect } from 'react'
import { TOOL_LIST } from '../constants.js'
import { useSketchStore } from '../store/useSketchStore.js'
import { exportCanvasPng } from '../utils/storage.js'

/**
 * Shortcuts call the same store actions as the buttons. The listener is on
 * window and always reads getState(), so it does not close over stale tool or
 * history values. It is removed when the component unmounts.
 */
export function useKeyboardShortcuts(canvasRef) {
  useEffect(() => {
    function onKeyDown(event) {
      const store = useSketchStore.getState()
      const tag = event.target?.tagName
      const typing = tag === 'INPUT' || tag === 'TEXTAREA' || event.target?.isContentEditable

      if (store.dialog) {
        if (event.key === 'Escape') {
          event.preventDefault()
          store.closeDialog()
        }
        return
      }

      if (typing) return

      const meta = event.ctrlKey || event.metaKey
      const key = event.key.toLowerCase()

      if (meta && key === 'z' && !event.shiftKey) {
        event.preventDefault()
        store.undo()
        return
      }

      if (meta && ((key === 'z' && event.shiftKey) || key === 'y')) {
        event.preventDefault()
        store.redo()
        return
      }

      if (meta && event.shiftKey && key === 'e') {
        event.preventDefault()
        const result = exportCanvasPng(canvasRef.current)
        if (!result.ok && result.message) store.setNotice(result.message)
        return
      }

      if (meta && (event.key === 'Backspace' || event.key === 'Delete')) {
        event.preventDefault()
        if (store.elements.length > 0) store.openDialog('clear')
        return
      }

      if (meta || event.altKey) return

      if (event.key === '?' || (event.shiftKey && key === '/')) {
        event.preventDefault()
        store.openDialog('help')
        return
      }

      if (key === 'm') {
        store.toggleTheme()
        return
      }

      if (event.key === '[') {
        store.setSize(store.size - 1)
        return
      }

      if (event.key === ']') {
        store.setSize(store.size + 1)
        return
      }

      const tool = TOOL_LIST.find((item) => item.shortcut.toLowerCase() === key)
      if (tool) {
        event.preventDefault()
        store.setTool(tool.id)
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [canvasRef])
}
