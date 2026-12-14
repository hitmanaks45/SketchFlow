import { MAX_SIZE, MIN_SIZE, PALETTE } from '../constants.js'
import { useSketchStore } from '../store/useSketchStore.js'

export default function StylePanel() {
  const color = useSketchStore((state) => state.color)
  const size = useSketchStore((state) => state.size)
  const tool = useSketchStore((state) => state.tool)
  const setColor = useSketchStore((state) => state.setColor)
  const setSize = useSketchStore((state) => state.setSize)
  const eraser = tool === 'eraser'

  return (
    <section
      className="style-panel pointer-events-auto flex w-auto max-w-full items-center gap-3 rounded-2xl border border-zinc-200/80 bg-white/95 p-2 shadow-panel backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95 sm:gap-4 sm:p-2.5"
      aria-label="Stroke style"
    >
      <div className="flex shrink-0 items-center gap-2">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
          {eraser ? 'Eraser' : 'Color'}
        </p>
        <span
          className="inline-block rounded-full border border-zinc-300 dark:border-zinc-600"
          style={{
            width: Math.max(size, 8),
            height: Math.max(size, 8),
            background: eraser ? 'transparent' : color,
            boxShadow: eraser ? 'inset 0 0 0 2px #a1a1aa' : undefined,
          }}
        />
      </div>

      {!eraser && <div className="flex shrink-0 items-center gap-1.5 border-l border-zinc-200 pl-3 dark:border-zinc-700">
        {PALETTE.map((swatch) => {
          const active = !eraser && swatch.toLowerCase() === color.toLowerCase()
          return (
            <button
              key={swatch}
              type="button"
              aria-label={`Use color ${swatch}`}
              aria-pressed={active}
              disabled={eraser}
              onClick={() => setColor(swatch)}
              className={`h-6 w-6 shrink-0 rounded-full border border-zinc-300 transition-transform hover:scale-110 dark:border-zinc-600 ${
                active ? 'ring-2 ring-indigo-500 ring-offset-2 ring-offset-white dark:ring-offset-zinc-900' : ''
              }`}
              style={{ backgroundColor: swatch }}
            />
          )
        })}
        <label className="sr-only" htmlFor="custom-color">
          Custom color
        </label>
        <input
          id="custom-color"
          type="color"
          aria-label="Custom color"
          disabled={eraser}
          value={toColorInputValue(color)}
          onChange={(event) => setColor(event.target.value)}
          className="h-6 w-6 shrink-0 cursor-pointer rounded-full border border-zinc-300 bg-transparent p-0 disabled:cursor-not-allowed dark:border-zinc-600"
        />
      </div>}

      <div className="w-28 shrink-0 border-l border-zinc-200 pl-3 dark:border-zinc-700 sm:w-36">
        <label htmlFor="brush-size" className="flex items-center justify-between text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
          <span>{eraser ? 'Eraser size' : 'Brush size'}</span><span className="tabular-nums text-zinc-800 dark:text-zinc-100">{size}px</span>
        </label>
        <input
          id="brush-size"
          type="range"
          min={MIN_SIZE}
          max={MAX_SIZE}
          value={size}
          aria-valuemin={MIN_SIZE}
          aria-valuemax={MAX_SIZE}
          aria-valuenow={size}
          onChange={(event) => setSize(event.target.value)}
          className="mt-1 block w-full accent-indigo-600"
        />
      </div>
    </section>
  )
}

function toColorInputValue(color) {
  if (/^#[0-9a-fA-F]{6}$/.test(color)) return color
  if (/^#[0-9a-fA-F]{3}$/.test(color)) {
    const red = color[1]
    const green = color[2]
    const blue = color[3]
    return `#${red}${red}${green}${green}${blue}${blue}`
  }
  return '#1e1e1e'
}
