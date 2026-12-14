import { TOOL_LIST } from '../constants.js'
import { useSketchStore } from '../store/useSketchStore.js'
import { TOOL_ICONS } from './icons.jsx'

export default function Toolbar() {
  const tool = useSketchStore((state) => state.tool)
  const setTool = useSketchStore((state) => state.setTool)

  return (
    <div
      className="sketch-dock pointer-events-auto flex max-w-full items-center gap-0.5 overflow-x-auto rounded-[18px] border border-zinc-200/80 bg-white/95 p-1 shadow-panel backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95"
      role="toolbar"
      aria-label="Drawing tools"
    >
      {TOOL_LIST.map((item) => {
        const Icon = TOOL_ICONS[item.id]
        const active = tool === item.id
        return (
          <button
            key={item.id}
            type="button"
            title={`${item.label} (${item.shortcut})`}
            aria-label={item.label}
            aria-pressed={active}
            aria-keyshortcuts={item.shortcut}
            onClick={() => setTool(item.id)}
            className={`relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
              active
                ? 'bg-indigo-600 text-white shadow-sm ring-2 ring-indigo-500/25'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white'
            }`}
          >
            <Icon />
            <span className="absolute bottom-0.5 right-1 hidden text-[9px] font-semibold leading-none text-current opacity-70 sm:block">
              {item.shortcut}
            </span>
          </button>
        )
      })}
    </div>
  )
}
