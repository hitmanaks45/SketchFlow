import { useCallback, useEffect, useRef, useState } from 'react'
import Alerts from './components/Alerts.jsx'
import CanvasBoard from './components/CanvasBoard.jsx'
import ConfirmDialog from './components/ConfirmDialog.jsx'
import Header from './components/Header.jsx'
import HelpDialog from './components/HelpDialog.jsx'
import StylePanel from './components/StylePanel.jsx'
import Toolbar from './components/Toolbar.jsx'
import { useAutosave } from './hooks/useAutosave.js'
import { useCanvas } from './hooks/useCanvas.js'
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts.js'
import { useSketchStore } from './store/useSketchStore.js'
import { exportCanvasPng } from './utils/storage.js'

export default function App() {
  const canvasRef = useRef(null)
  const stageRef = useRef(null)
  const theme = useSketchStore((state) => state.theme)
  const dialog = useSketchStore((state) => state.dialog)
  const [textDraft, setTextDraft] = useState(null)

  const requestText = useCallback((draft) => setTextDraft(draft), [])
  useCanvas(canvasRef, requestText)
  useAutosave()
  useKeyboardShortcuts(canvasRef)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark')
    document.documentElement.style.colorScheme = theme
  }, [theme])

  const exportDrawing = useCallback(() => {
    const result = exportCanvasPng(canvasRef.current)
    if (!result.ok && result.message) useSketchStore.getState().setNotice(result.message)
  }, [])

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      <Header onExport={exportDrawing} />
      <Alerts />
      {/* min-h-0 lets this region shrink inside the column instead of spilling past the viewport. */}
      <main ref={stageRef} className="relative min-h-0 flex-1">
        <CanvasBoard canvasRef={canvasRef} />
        {textDraft && <textarea
          autoFocus
          aria-label="Text to add to the whiteboard"
          placeholder="Type something…"
          rows={2}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.preventDefault()
              setTextDraft(null)
            }
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault()
              const text = event.currentTarget.value.trim()
              if (text) useSketchStore.getState().commitElement({ ...textDraft, type: 'text', text })
              event.currentTarget.dataset.committed = 'true'
              setTextDraft(null)
            }
            event.stopPropagation()
          }}
          onBlur={(event) => {
            const text = event.currentTarget.value.trim()
            if (!event.currentTarget.dataset.committed && text) useSketchStore.getState().commitElement({ ...textDraft, type: 'text', text })
            setTextDraft(null)
          }}
          className="absolute z-10 min-w-48 resize rounded-md border border-indigo-400 bg-white/95 p-2 text-sm shadow-lg outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-zinc-900"
          style={{ left: `${(canvasRef.current?.offsetLeft ?? 0) + Math.min(textDraft.x, Math.max(8, (canvasRef.current?.clientWidth ?? window.innerWidth) - 240))}px`, top: `${(canvasRef.current?.offsetTop ?? 0) + Math.min(textDraft.y, Math.max(8, (canvasRef.current?.clientHeight ?? window.innerHeight) - 120))}px`, color: textDraft.color, fontSize: `${Math.max(12, textDraft.size * 4)}px` }}
        />}
        <div className="pointer-events-none absolute inset-x-2 bottom-3 z-20 flex flex-col items-center gap-2 sm:inset-x-0 sm:bottom-5">
          <Toolbar />
          <StylePanel />
        </div>
      </main>
      {dialog === 'clear' && <ConfirmDialog />}
      {dialog === 'help' && <HelpDialog />}
    </div>
  )
}
