import { useSketchStore } from '../store/useSketchStore.js'
import {
  IconDownload,
  IconHelp,
  IconMoon,
  IconRedo,
  IconSun,
  IconTrash,
  IconUndo,
} from './icons.jsx'

export default function Header({ onExport }) {
  const markCount = useSketchStore((state) => state.elements.length)
  const canUndo = useSketchStore((state) => state.undoStack.length > 0)
  const canRedo = useSketchStore((state) => state.redoStack.length > 0)
  const theme = useSketchStore((state) => state.theme)
  const saveStatus = useSketchStore((state) => state.saveStatus)
  const undo = useSketchStore((state) => state.undo)
  const redo = useSketchStore((state) => state.redo)
  const openDialog = useSketchStore((state) => state.openDialog)
  const toggleTheme = useSketchStore((state) => state.toggleTheme)

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-zinc-200 bg-white/95 px-3 dark:border-zinc-800 dark:bg-zinc-950 sm:px-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-sm">
          <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true"><path d="M5 17.5 17.5 5l1.5 1.5L6.5 19H5v-1.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/><path d="m14.5 8 1.5 1.5M4 21h16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold tracking-tight">SketchFlow</p>
          <p className="hidden text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400 sm:block">Whiteboard</p>
        </div>
      </div>

      <p className="shrink-0 text-xs tabular-nums text-zinc-500 dark:text-zinc-400" aria-live="polite">
        {markCount} {markCount === 1 ? 'mark' : 'marks'}
      </p>
      <span className="hidden items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 sm:inline-flex" role="status" aria-live="polite">
        <span className={`h-1.5 w-1.5 rounded-full ${saveStatus === 'saved' ? 'bg-emerald-500' : saveStatus === 'error' ? 'bg-rose-500' : 'animate-pulse bg-amber-500'}`} />
        {saveStatus === 'saving' ? 'Saving' : saveStatus === 'error' ? 'Save issue' : 'Saved'}
      </span>

      <div className="ml-auto flex items-center gap-1 overflow-x-auto">
        <IconButton label="Undo" shortcut="Ctrl+Z" onClick={undo} disabled={!canUndo}>
          <IconUndo />
        </IconButton>
        <IconButton label="Redo" shortcut="Ctrl+Y" onClick={redo} disabled={!canRedo}>
          <IconRedo />
        </IconButton>
        <span className="mx-1 hidden h-6 w-px bg-zinc-200 dark:bg-zinc-700 sm:block" />
        <IconButton label="Clear canvas" shortcut="Ctrl+Backspace" onClick={() => openDialog('clear')} disabled={markCount === 0}>
          <IconTrash />
        </IconButton>
        <IconButton label="Export PNG" shortcut="Ctrl+Shift+E" onClick={onExport}>
          <IconDownload />
        </IconButton>
        <IconButton label="Keyboard shortcuts" shortcut="?" onClick={() => openDialog('help')}>
          <IconHelp />
        </IconButton>
        <IconButton label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} shortcut="M" onClick={toggleTheme}>
          {theme === 'dark' ? <IconSun /> : <IconMoon />}
        </IconButton>
      </div>
    </header>
  )
}

function IconButton({ label, shortcut, onClick, disabled, children }) {
  return (
    <button
      type="button"
      title={shortcut ? `${label} (${shortcut})` : label}
      aria-label={label}
      aria-keyshortcuts={shortcut}
      onClick={onClick}
      disabled={disabled}
      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-35 dark:text-zinc-200 dark:hover:bg-zinc-800"
    >
      {children}
    </button>
  )
}
