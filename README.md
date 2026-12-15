# SketchFlow

SketchFlow is a browser based digital whiteboard built with React, JavaScript, Vite, Tailwind CSS, Zustand, and the HTML Canvas API. It has a compact floating tool dock, a responsive style panel, and a light or dark interface. Sketch data remains in the visitor's browser.

## Features

- Freehand pen, text, eraser, line, arrow, rectangle, circle, and triangle tools
- Color swatches, custom color input, and adjustable brush size
- Undo and redo with up to 50 scene snapshots
- Confirmed clear action that can be undone
- PNG download with a paper and dot grid background
- Keyboard shortcuts and Shift constrained drawing
- Debounced `localStorage` autosave with a save status indicator
- Mouse, pen, and touch input using Pointer Events
- Responsive floating controls and light or dark application chrome

## Requirements and setup

Install Node.js 18 or newer, then run:

```sh
npm install
npm run dev
```

Vite prints the local address, usually `http://localhost:5173`.

## Commands

```sh
npm test        # Pure geometry, history, pointer, and storage checks
npm run build   # Production output in dist/
npm run preview # Preview the production build locally
```

## Architecture

`src/store/useSketchStore.js` keeps the committed scene, selected tool and style, history, dialogs, notices, and save status in Zustand. Each completed mark is a plain JavaScript object in the `elements` scene array. `src/utils/drawElement.js` redraws that scene onto the canvas.

`src/hooks/useCanvas.js` owns the canvas lifecycle and pointer events. Its React ref holds the in-progress mutable draft so pointer movement does not rerender the application. `requestAnimationFrame` coalesces pointer updates into at most one scene redraw per frame. A `ResizeObserver` and a device-pixel-ratio media query keep the canvas sharp and repaint it after resize. The hook removes its listeners, observer, subscription, and pending animation frame on cleanup.

`src/hooks/useAutosave.js` subscribes to persisted Zustand fields and writes a debounced, versioned snapshot. `src/utils/storage.js` validates restored data, handles storage failures, and builds the PNG export. Undo and redo history are intentionally session only.

```text
src/
  App.jsx
  components/       Header, toolbar, style panel, dialogs, and notices
  hooks/            Canvas lifecycle, autosave, keyboard shortcuts
  store/            Zustand scene and UI state
  utils/            Drawing, geometry, history, pointer mapping, storage
  constants.js
  index.css
  main.jsx
scripts/verify-core.mjs
```

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| P / E / L / A / R / C / T | Pen / eraser / line / arrow / rectangle / circle / triangle |
| X | Place text; type and press Enter to commit (Shift+Enter adds a line) |
| `[` / `]` | Decrease / increase brush size |
| Shift + drag | Snap lines and arrows to 45°; constrain rectangle and triangle bounds |
| Ctrl/Cmd + Z | Undo |
| Ctrl/Cmd + Y or Ctrl/Cmd + Shift + Z | Redo |
| Ctrl/Cmd + Shift + E | Export PNG |
| Ctrl/Cmd + Backspace | Open clear confirmation |
| M | Toggle light or dark chrome |
| ? | Show shortcut help |
| Esc | Close a dialog |

Shortcuts are paused when an input is focused or a dialog is open. To add text, select Text and click the canvas where it should start. Type into the editor and press Enter to save; Shift+Enter inserts a newline, Escape cancels, and clicking elsewhere saves the entered text.

## Deploy to Vercel

Push the project to GitHub and import the repository in Vercel. Use the Vite preset, `npm run build` as the build command, and `dist` as the output directory. No environment variables or backend services are required. The default Vite configuration serves from the domain root. The Vercel CLI also works with `vercel` from this directory.

## Data and limitations

Saved drawings are local to the browser profile and are not uploaded to the deployment. Storage payloads are validated on load; undo history is not restored after a refresh. The canvas is a scene of strokes, text, and shapes rather than selectable individual objects. Selection and collaboration are not implemented.
