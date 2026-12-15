import { useEffect, useRef } from 'react'
import { MAX_ELEMENTS } from '../constants.js'
import { useSketchStore } from '../store/useSketchStore.js'
import { drawScene } from '../utils/drawElement.js'
import { cloneElement, createElement, hasVisibleSize, updateDraft } from '../utils/elements.js'
import { pointFromEvent } from '../utils/pointer.js'
import { createId } from '../utils/elements.js'

/**
 * Owns the canvas bitmap, pointer input, and redraw loop.
 *
 * React state stores finished shapes. The in-progress shape stays in a ref
 * (the transient coordinates live outside React). Pointer moves only update
 * that draft and schedule one redraw per frame.
 */
export function useCanvas(canvasRef, onTextRequest) {
  const draftRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const parent = canvas?.parentElement
    if (!canvas || !parent) return undefined

    const context = canvas.getContext('2d')
    if (!context) {
      console.error('SketchFlow could not get a canvas 2D context')
      return undefined
    }

    let frame = 0
    let activePointer = null
    let removeDprWatch = () => {}

    function ensureBitmap() {
      const dpr = window.devicePixelRatio || 1
      const cssWidth = parent.clientWidth
      const cssHeight = parent.clientHeight
      if (cssWidth < 1 || cssHeight < 1) return false

      const nextWidth = Math.max(1, Math.round(cssWidth * dpr))
      const nextHeight = Math.max(1, Math.round(cssHeight * dpr))
      // Setting canvas.width clears the bitmap, so only do it when the size changed.
      if (canvas.width !== nextWidth || canvas.height !== nextHeight) {
        canvas.width = nextWidth
        canvas.height = nextHeight
      }
      return true
    }

    function paint() {
      if (!ensureBitmap()) return

      const dpr = window.devicePixelRatio || 1
      const cssWidth = canvas.width / dpr
      const cssHeight = canvas.height / dpr

      // Draw in CSS pixels. The transform maps them onto the physical bitmap.
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      context.clearRect(0, 0, cssWidth, cssHeight)

      try {
        drawScene(context, useSketchStore.getState().elements, draftRef.current)
      } catch (error) {
        console.error('SketchFlow could not draw the scene', error)
      }
    }

    function requestDraw() {
      if (frame) return
      frame = window.requestAnimationFrame(() => {
        frame = 0
        paint()
      })
    }

    function watchDpr() {
      const query = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`)
      const onChange = () => {
        query.removeEventListener('change', onChange)
        requestDraw()
        watchDpr()
      }
      query.addEventListener('change', onChange)
      removeDprWatch = () => query.removeEventListener('change', onChange)
    }

    function finishStroke(event, cancelled = false) {
      if (event.pointerId !== activePointer) return
      activePointer = null

      if (canvas.hasPointerCapture?.(event.pointerId)) {
        try {
          canvas.releasePointerCapture(event.pointerId)
        } catch {
          /* The pointer may already have been cancelled. */
        }
      }

      const finished = draftRef.current
      draftRef.current = null

      if (!cancelled && finished && hasVisibleSize(finished)) {
        const store = useSketchStore.getState()
        if (store.elements.length >= MAX_ELEMENTS) {
          store.setNotice('This sketch has reached the maximum number of shapes.')
        } else {
          store.commitElement(cloneElement(finished))
        }
      }

      paint()
    }

    function onPointerDown(event) {
      if (activePointer !== null || event.button !== 0) return
      if (useSketchStore.getState().dialog) return

      event.preventDefault()
      const point = pointFromEvent(event, canvas)
      const { tool, color, size } = useSketchStore.getState()
      if (tool === 'text') {
        onTextRequest({ x: point.x, y: point.y, color, size, id: createId() })
        return
      }
      activePointer = event.pointerId

      try {
        canvas.setPointerCapture(event.pointerId)
      } catch {
        /* Capture can fail if the pointer ended before we asked for it. */
      }

      draftRef.current = createElement(tool, color, size, point)
      requestDraw()
    }

    function onPointerMove(event) {
      if (event.pointerId !== activePointer || !draftRef.current) return
      event.preventDefault()
      const point = pointFromEvent(event, canvas)
      if (updateDraft(draftRef.current, point, event.shiftKey)) requestDraw()
    }

    function onContextMenu(event) {
      event.preventDefault()
    }

    function onPointerCancel(event) {
      finishStroke(event, true)
    }

    const resizeObserver = new ResizeObserver(() => {
      requestDraw()
    })
    resizeObserver.observe(parent)
    watchDpr()

    let lastElements = useSketchStore.getState().elements
    const unsubscribe = useSketchStore.subscribe((state) => {
      if (state.elements !== lastElements) {
        lastElements = state.elements
        requestDraw()
      }
    })

    canvas.addEventListener('pointerdown', onPointerDown, { passive: false })
    canvas.addEventListener('pointermove', onPointerMove, { passive: false })
    canvas.addEventListener('pointerup', finishStroke)
    canvas.addEventListener('pointercancel', onPointerCancel)
    canvas.addEventListener('contextmenu', onContextMenu)
    window.addEventListener('resize', requestDraw)

    requestDraw()

    return () => {
      window.cancelAnimationFrame(frame)
      removeDprWatch()
      resizeObserver.disconnect()
      unsubscribe()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerup', finishStroke)
      canvas.removeEventListener('pointercancel', onPointerCancel)
      canvas.removeEventListener('contextmenu', onContextMenu)
      window.removeEventListener('resize', requestDraw)
      draftRef.current = null
    }
  }, [canvasRef, onTextRequest])
}
