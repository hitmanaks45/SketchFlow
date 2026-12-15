import { useSketchStore } from '../store/useSketchStore.js'

export default function CanvasBoard({ canvasRef }) {
  const markCount = useSketchStore((state) => state.elements.length)
  const tool = useSketchStore((state) => state.tool)

  return (
    <div className="canvas-stage absolute inset-0 touch-none">
      <canvas
        ref={canvasRef}
        aria-label="SketchFlow drawing surface"
        className={`block h-full w-full ${tool === 'eraser' ? 'cursor-cell' : tool === 'text' ? 'cursor-text' : 'cursor-crosshair'}`}
      />
      {markCount === 0 && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 pb-28">
          <div className="max-w-sm text-center">
            <p className="text-sm font-medium text-zinc-600">Draw on the board</p>
            <p className="mt-1 text-xs leading-5 text-zinc-500">
              Draw with the pen or choose Text to type on the board. Your sketch is saved in this browser.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
