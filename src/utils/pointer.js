/**
 * Convert a pointer position into the canvas coordinate system.
 *
 * The bitmap is `cssSize * devicePixelRatio` pixels, but we draw in CSS pixels
 * after ctx.setTransform(dpr, ...). The pointer lives in viewport pixels, and
 * the canvas box on screen can differ slightly from that CSS buffer (rounding,
 * mobile browser chrome, a fractional devicePixelRatio). Scaling by the ratio
 * of the two widths keeps the stroke under the cursor.
 *
 * Coordinates are rounded to 1/100px so saved JSON stays small and stable.
 */
export function mapPointerToCanvas(clientX, clientY, rect, bitmapWidth, bitmapHeight, dpr) {
  const safeDpr = dpr || 1
  const cssWidth = bitmapWidth / safeDpr
  const cssHeight = bitmapHeight / safeDpr
  const scaleX = rect.width ? cssWidth / rect.width : 1
  const scaleY = rect.height ? cssHeight / rect.height : 1

  return {
    x: Math.round((clientX - rect.left) * scaleX * 100) / 100,
    y: Math.round((clientY - rect.top) * scaleY * 100) / 100,
  }
}

export function pointFromEvent(event, canvas) {
  const rect = canvas.getBoundingClientRect()
  const dpr = window.devicePixelRatio || 1
  return mapPointerToCanvas(event.clientX, event.clientY, rect, canvas.width, canvas.height, dpr)
}
