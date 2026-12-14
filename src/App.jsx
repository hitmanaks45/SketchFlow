import { useCallback, useEffect, useRef } from 'react'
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
  const theme = useSketchStore((state) => state.theme)
  const dialog = useSketchStore((state) => state.dialog)

  useCanvas(canvasRef)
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
      <main className="relative min-h-0 flex-1">
        <CanvasBoard canvasRef={canvasRef} />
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
