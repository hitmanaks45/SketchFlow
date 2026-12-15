# SketchFlow interview prep

Thirty questions about this repository, with answers that match the code as it is written. If a function name is mentioned, it exists under `src/`. Read that file before treating the answer as memorized.

## 1. Why is the sketch stored as elements instead of a bitmap?

The canvas is a view. The source of truth is the `elements` array in `useSketchStore`: each item is a plain object such as a freehand stroke or a rectangle. Undo, reload, and resize all need to reproduce the drawing, and a bitmap cannot do that once `canvas.width` has been reset, because assigning the width clears every pixel. `drawScene` walks the array and paints it again. The tradeoff is that a long freehand stroke stores many points, which is why `MAX_POINTS` and `MAX_ELEMENTS` exist.

## 2. Why Zustand instead of React Context?

Tool settings, the finished scene, dialogs, and banners are shared by the header, the toolbar, and listeners that are not rendering. Context would re-render every consumer when the scene changes, and the provider would have to be wired through `App`. Zustand's `create` store can be read with `useSketchStore(selector)` in components and with `getState()` inside `useCanvas` and `useKeyboardShortcuts`, so a pointer move does not have to go through React at all. Redux would add actions, reducers, and a provider this app does not need.

## 3. What is in the store, and what is kept out on purpose?

`useSketchStore` holds `elements`, `undoStack`, `redoStack`, `tool`, `color`, `size`, `theme`, `dialog`, `notice`, and `saveError`, plus the actions that change them. The in-progress stroke is not in the store. It lives in `draftRef` inside `useCanvas` until `pointerup`. Undo stacks are also left out of the saved snapshot in `saveState`. Persisting them would bloat `localStorage` and restore a history the user cannot see building.

## 4. Why is the draft in a ref, and why is that object mutated?

`draftRef` is a `useRef`. `pointermove` can fire far more often than React should render. Writing each point into state would re-render the header and panels for every sample. `updateDraft` mutates the draft object: it pushes points or updates `x2` and `y2`. That is safe only because the draft is not React state and is not yet inside an undo snapshot. On `pointerup`, `cloneElement` copies the points into new objects before `commitElement`, so later mutation cannot change history.

## 5. How do the two stacks implement undo and redo?

`history.js` keeps two arrays. `undoStack` stores scenes from before each commit, oldest first. `redoStack` stores scenes that undo just left. `commitElements` does three things: append the current `elements` array to `undoStack`, set `redoStack` to `[]`, and replace `elements` with the next scene. `undoHistory` pops the undo stack and pushes the current scene onto the redo stack. `redoHistory` does the reverse. If a stack is empty, the function returns the same state object so Zustand does not notify listeners.

## 6. Why does a new stroke clear the redo stack?

Redo means "go forward along the history I just left." After undo, the user might draw something else. The old future no longer follows from the current scene. `commitElements` therefore sets `redoStack` to an empty array. This is the same model as a text editor: typing after undo drops the redo branch. The core check in `scripts/verify-core.mjs` covers that case.

## 7. Why can an undo snapshot store the elements array by reference?

Finished element objects and the arrays that hold them are treated as immutable. A new stroke builds a new array with `[...state.elements, element]`. It does not `push` into the previous array. Because nothing mutates an array after it is stored, `undoStack` can keep that array reference. A deep clone on every stroke would also work, but it would copy every earlier point for no extra safety. The one place a copy is required is the draft, which is mutable until `cloneElement` runs.

## 8. What does `MAX_HISTORY` protect against?

Each commit keeps the previous scene. A long session would retain every past array and its points. `commitElements` and `redoHistory` end with `.slice(-limit)`, and the store passes `MAX_HISTORY` (50) by default. The oldest snapshot is dropped. The drawing on screen is unchanged; the user just cannot undo past the cap. Clear uses the same helper, so a clear is one undoable commit and still counts toward the cap.

## 9. How can Clear be both confirmed and undoable?

The header opens `dialog: 'clear'` instead of deleting immediately. `ConfirmDialog` focuses Cancel so Enter does not wipe the board by accident. Confirm calls `clearCanvas`, which runs `commitElements(state, [])` and closes the dialog. The previous element array is on `undoStack`, so Undo puts it back. The dialog copy says that explicitly. If the board is already empty, the button is disabled and `clearCanvas` only closes the dialog.

## 10. Walk through one stroke from pointerdown to the next paint.

`onPointerDown` ignores extra pointers and any button other than the primary. It stores `event.pointerId`, calls `setPointerCapture`, and builds an element with `createElement` from the current tool, color, and size. Moves call `pointFromEvent`, then `updateDraft`, then `requestDraw`. On `pointerup`, the hook clones the draft, calls `commitElement`, and paints immediately. On `pointercancel`, it discards the draft, releases the active pointer, and paints the committed scene. `commitElement` refuses a geometric shape shorter than `MIN_SHAPE_DISTANCE` (2px) via `hasVisibleSize`. A one-point pen or eraser stroke is kept, and `strokeFreehand` draws it as a dot.

## 11. Why schedule drawing with `requestAnimationFrame`?

A fast pointer can emit many moves before the next frame. Painting on each move would repeat the same full-scene redraw. `requestDraw` records one frame id and returns if a frame is already queued, so those moves collapse into a single `paint`. The draft ref already holds the latest point when that frame runs. The frame id is cancelled in the effect cleanup. `pointerup` also calls `paint` directly so the finished stroke does not wait another frame.

## 12. How does device pixel ratio keep lines sharp?

CSS pixels and hardware pixels are not the same on a retina screen. `ensureBitmap` sets `canvas.width` to `clientWidth * devicePixelRatio` (rounded). `paint` then calls `setTransform(dpr, 0, 0, dpr, 0, 0)` and draws in CSS pixels, so a 4px brush is 4 CSS pixels wide and about 8 physical pixels on a 2x display. A `matchMedia('(resolution: …dppx)')` listener rebuilds the bitmap when the window moves to a display with a different ratio. The width is assigned only when it changes, because assigning `canvas.width` clears the bitmap.

## 13. How are pointer coordinates mapped onto the canvas?

`mapPointerToCanvas` takes `clientX/clientY`, the canvas rectangle, the bitmap size, and the device pixel ratio. The CSS buffer is `bitmap / dpr`. If the on-screen rectangle is not exactly that size, the point is scaled by `cssWidth / rect.width` and the same for height:

`x = (clientX - rect.left) * (bitmapWidth / dpr / rect.width)`

Results are rounded to 1/100 of a pixel so saved JSON stays stable. Using `clientX - rect.left` alone is wrong when the layout size and the CSS buffer disagree.

## 14. How can the canvas resize without losing the drawing?

`ResizeObserver` watches the stage element, not the window alone, so a banner that steals vertical space is included. `ensureBitmap` may reset the bitmap, which clears pixels. `paint` then draws `elements` again in the same CSS-pixel coordinates. Shapes do not scale with the window; they stay put, and anything past the new edge is clipped until the board grows again. The data is still in the store. That is also why a full redraw, not an incremental blit, is the resize strategy.

## 15. Why redraw the whole scene instead of painting only the new stroke?

Undo, redo, clear, and resize all change pixels that are already on the board. An incremental pen stroke cannot remove a shape that undo just dropped. Eraser strokes also depend on order: they only knock out what was painted before them. `drawScene` always starts from a cleared surface and walks the full list, then the draft if there is one. The cost is fine for a whiteboard of a few thousand marks, and the cap in `MAX_ELEMENTS` keeps a hostile save from making that loop unbounded.

## 16. How does the eraser work?

An eraser is an element with `type: 'eraser'` and the same point list as a pen stroke. In `drawElement`, that type sets `globalCompositeOperation` to `destination-out` and strokes an opaque black path. Destination-out clears the destination alpha where the stroke lands, so earlier marks disappear and the CSS paper shows through. The eraser is stored in the scene, so it survives undo and a reload. It does not delete vector objects; a mark underneath is still in the array, with a transparent hole painted over it later.

## 17. Why is the eraser stroke black, not the paper color?

`destination-out` uses the source alpha, not the source color, to decide what to remove. A transparent or paper-colored stroke with zero alpha would erase nothing. Black `#000000` is fully opaque, so the whole brush width is removed. Painting with the paper color and `source-over` would also look like an eraser until the paper color changed, and those strokes would show up as solid bars in a transparent export. Destination-out stays correct because the live canvas has no baked background.

## 18. Why do shapes store two corners instead of a center and radius?

`createElement` records the gesture: `x1, y1` on pointer down and `x2, y2` as the pointer moves. The circle, rectangle, and triangle are derived at paint time from those corners. `circleFromDrag` is the only place that turns a drag into a center and radius, so the preview and the committed shape cannot drift apart. Shift-constrained rectangles use `dragBox` while the draft is updated, and the stored corners are the constrained ones.

## 19. How does the circle stay a circle?

`circleFromDrag` sets the diameter to `min(|dx|, |dy|)` and anchors the circle at the corner where the drag started. A wide, short drag still produces a circle, not an ellipse. The radius is half of that diameter. `strokeCircle` skips a radius under half a pixel. The element still has to pass `MIN_SHAPE_DISTANCE` on the raw corner distance before it is committed, so a tiny click does not leave a speck.

## 20. How is the arrowhead calculated?

`strokeArrow` takes `atan2(y2 - y1, x2 - x1)` as the direction. The head length is `18 + size * 3`, capped by the line length so a tiny arrow is not all head. The shaft stops a bit before the tip (`headLength * 0.72`) so the stroke does not stick out through the triangle. The head is a filled triangle at `angle ± π/7`. Shift uses `snapAngle`, which rounds that same angle to the nearest `π/4` and keeps the original length.

## 21. How does freehand smoothing work, and what happens on Shift?

`strokeFreehand` draws one point as a filled dot and two points as a straight line. For longer strokes it uses `quadraticCurveTo` through the midpoint of each segment, which rounds the corners without a library. `updateDraft` drops samples closer than `MIN_POINT_DISTANCE` (1.25px) so a slow drag does not store a point per event. Holding Shift replaces the point list with `[start, current]`, which is the straight-line gesture, still stored as a freehand element.

## 22. Why pointer events instead of mouse plus touch listeners?

`pointerdown`, `pointermove`, and `pointerup` cover mouse, pen, and touch with one set of handlers. A second finger is ignored because `activePointer` already holds an id. `touch-action: none` on the stage (Tailwind `touch-none`, also set on `canvas` in CSS) stops the browser from scrolling or zooming the page while drawing. The listeners are registered with `{ passive: false }` so `preventDefault` is allowed on down and move.

## 23. What do `setPointerCapture` and `pointercancel` prevent?

Without capture, leaving the canvas mid-stroke ends the move events and the draft can get stuck. `setPointerCapture` sends later events to the canvas until release, even if the pointer is over the toolbar or outside the window. `pointerup` calls `finishStroke` and commits a valid draft; `pointercancel` calls the same finish path with a cancellation flag, so interrupted gestures are discarded and `activePointer` is cleared. Both named handlers are removed during cleanup. Capture is wrapped in `try/catch` because it can throw if the pointer is already gone.

## 24. What does the canvas effect clean up, and why does StrictMode matter?

The effect in `useCanvas` returns a function that cancels the animation frame, disconnects the `ResizeObserver`, removes the resolution listener, unsubscribes from Zustand, and removes every canvas and window listener it added. It also clears `draftRef`. React StrictMode mounts, unmounts, and mounts again in development. If the cleanup were missing, those listeners would stack and one pointer move would append duplicate points. `useKeyboardShortcuts` and `useAutosave` remove their window listener and store subscription the same way.

## 25. How is saved JSON validated?

`loadState` reads `sketchflow-state-v1` inside `try/catch`. `JSON.parse` failure, a non-object payload, or `version` other than `1` returns a blank board and a notice string. Otherwise `sanitizeElement` rebuilds each element from known fields only. It does not spread the raw object. The type must be in `TOOL_IDS`. Colors must match a 3- or 6-digit hex pattern, otherwise they become `DEFAULT_COLOR`. Points and corners must be finite numbers. Ids that are not a short safe token are replaced. The UI shows "some saved shapes were invalid" when anything was dropped or trimmed.

## 26. What happens on corrupt data, a bad version, or a full disk quota?

Corrupt JSON: `loadState` logs a warning and returns `notice` text that `Alerts` renders. Nothing from the broken string is drawn. Version `2`: the elements inside are ignored, because applying an unknown shape would be a guess. The inline script in `index.html` uses the same `try/catch`, so a broken save cannot throw before React starts. `saveState` catches `setItem` failures, including `QuotaExceededError`, and returns `{ ok: false, message }`. `useAutosave` puts that message in `saveError`. The drawing stays in memory either way; only the persistence step failed.

## 27. Why is autosave debounced, and what is excluded?

`useAutosave` subscribes to the store and waits 250ms after the last relevant change. Dragging a slider or drawing several strokes would otherwise write `localStorage` on every update. The subscription compares `elements`, `tool`, `color`, `size`, and `theme` to the previous snapshot. Dialog, notice, `saveError`, and `saveStatus` changes do not schedule a write. The payload is `{ version, elements, tool, color, size, theme }`. A relevant change shows `saving`; after the write it shows `saved` or `error`. Updating that feedback does not schedule another save.

## 28. How does theme avoid a flash, and why does the paper stay light?

`index.html` reads `sketchflow-state-v1` before the module bundle and adds the `dark` class when `theme === 'dark'`. Invalid JSON is ignored. `App` then keeps `documentElement.classList` and `colorScheme` in sync with the store, including when `M` or the header button calls `toggleTheme`. The board color is the constant `PAPER_COLOR` (`#f7f7f5`) in both themes. Dark mode restyles the header and floating panels. Stored strokes are hex colors; a black pen on a black board would look like a failed save. Export fills the same paper color so the PNG matches the board rather than the chrome.

## 29. Why export onto a second canvas?

The live canvas is transparent so eraser holes reveal the CSS grid. `canvas.toDataURL` on that surface would produce a PNG with a transparent background and no dots. `exportCanvasPng` creates a new canvas, fills `PAPER_COLOR`, draws the grid, then `drawImage`s the live bitmap on top. Transparent holes show the paper. The live canvas is not modified, so the next stroke is not stuck with a baked background. The download is an object URL-free data URL with a timestamped `sketchflow-….png` name. A tainted canvas or a huge board throws, and that error becomes a notice.

## 30. How do shortcuts stay aligned with the buttons, and how is this tested?

`TOOL_LIST` in `constants.js` is the single list of tool id, label, and key. `Toolbar` renders it. `useKeyboardShortcuts` finds the tool with that key and calls `setTool`, the same action the button uses. Undo, redo, export, and clear call `undo`, `redo`, `exportCanvasPng`, and `openDialog('clear')`. The listener bails out when a dialog is open (except Escape) and when the event target is an input, so typing a hex value does not change tools. `npm test` runs `scripts/verify-core.mjs` against the pure pieces: coordinate mapping, circle and snap math, both history stacks, the history cap, sanitizing hostile colors, corrupt JSON, an unknown version, a partial element list, and a thrown quota error. Pointer capture and PNG download are checked by using the running app, because they need a browser.

## Shortcuts to mention if the interviewer asks "what would you add?"

Selection is a natural future tool. Text is now implemented as a scene element: select Text, click to place an inline editor, type, and press Enter to commit (Shift+Enter inserts a newline; Escape cancels). Committed text is rendered by the canvas, sanitized on restore, and uses the existing history and autosave paths. Collaboration would replace the autosave snapshot with a stream of commits, not a second drawing implementation. `toBlob` would replace `toDataURL` if export memory became a problem. Neither requires changing the two-stack history model.
