import { useSketchStore } from '../store/useSketchStore.js'

export default function Alerts() {
  const notice = useSketchStore((state) => state.notice)
  const saveError = useSketchStore((state) => state.saveError)
  const dismissNotice = useSketchStore((state) => state.dismissNotice)
  const dismissSaveError = useSketchStore((state) => state.dismissSaveError)

  if (!notice && !saveError) return null

  return (
    <div className="flex flex-col gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-100">
      {notice && (
        <Alert message={notice} onDismiss={dismissNotice} />
      )}
      {saveError && (
        <Alert message={saveError} onDismiss={dismissSaveError} />
      )}
    </div>
  )
}

function Alert({ message, onDismiss }) {
  return (
    <div className="flex items-start justify-between gap-3" role="status">
      <p>{message}</p>
      <button type="button" onClick={onDismiss} className="shrink-0 font-medium underline-offset-2 hover:underline">
        Dismiss
      </button>
    </div>
  )
}
