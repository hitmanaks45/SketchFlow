import { useEffect, useRef } from 'react'
import { useSketchStore } from '../store/useSketchStore.js'

export default function ConfirmDialog() {
  const cancelRef = useRef(null)
  const clearCanvas = useSketchStore((state) => state.clearCanvas)
  const closeDialog = useSketchStore((state) => state.closeDialog)

  useEffect(() => {
    cancelRef.current?.focus()
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/45 p-4"
      onPointerDown={closeDialog}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="clear-title"
        className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 shadow-panel dark:border-zinc-700 dark:bg-zinc-900"
        onPointerDown={(event) => event.stopPropagation()}
      >
        <h2 id="clear-title" className="text-base font-semibold">
          Clear the canvas?
        </h2>
        <p className="mt-2 text-sm leading-6 text-zinc-600 dark:text-zinc-300">
          Every mark on the board will be removed. You can undo this afterward, until the history limit is reached.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            ref={cancelRef}
            type="button"
            onClick={closeDialog}
            className="rounded-xl px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-200 dark:hover:bg-zinc-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={clearCanvas}
            className="rounded-xl bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Clear canvas
          </button>
        </div>
      </div>
    </div>
  )
}
