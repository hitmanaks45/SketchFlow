import { useEffect, useRef } from 'react'
import { SHORTCUT_HELP, TOOL_LIST } from '../constants.js'
import { useSketchStore } from '../store/useSketchStore.js'

export default function HelpDialog() {
  const closeRef = useRef(null)
  const closeDialog = useSketchStore((state) => state.closeDialog)

  useEffect(() => {
    closeRef.current?.focus()
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4"
      onPointerDown={closeDialog}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="help-title"
        className="max-h-[80vh] w-full max-w-md overflow-y-auto rounded-2xl border border-zinc-200 bg-white p-5 shadow-panel dark:border-zinc-700 dark:bg-zinc-900"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <h2 id="help-title" className="text-base font-semibold">
            Keyboard shortcuts
          </h2>
          <button
            ref={closeRef}
            type="button"
            onClick={closeDialog}
            className="rounded-lg px-2 py-1 text-sm text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Close
          </button>
        </div>
        <ul className="mt-4 space-y-2">
          {TOOL_LIST.map((tool) => (
            <ShortcutRow key={tool.id} keys={tool.shortcut} label={tool.label} />
          ))}
          {SHORTCUT_HELP.map((item) => (
            <ShortcutRow key={item.keys} keys={item.keys} label={item.label} />
          ))}
        </ul>
      </div>
    </div>
  )
}

function ShortcutRow({ keys, label }) {
  return (
    <li className="flex items-center justify-between gap-4 text-sm">
      <span className="text-zinc-700 dark:text-zinc-200">{label}</span>
      <kbd className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 font-sans text-xs text-zinc-600 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300">
        {keys}
      </kbd>
    </li>
  )
}
