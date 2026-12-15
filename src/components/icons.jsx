function Svg({ children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true" className="h-5 w-5">
      {children}
    </svg>
  )
}

const cap = { strokeLinecap: 'round', strokeLinejoin: 'round' }

export function IconPen() {
  return (
    <Svg>
      <path {...cap} d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3z" />
      <path {...cap} d="M13.5 6.5l3 3" />
    </Svg>
  )
}

export function IconEraser() {
  return (
    <Svg>
      <path {...cap} d="M4 16.5 14.2 6.3a2 2 0 0 1 2.8 0l1.7 1.7a2 2 0 0 1 0 2.8L8.5 21H4v-4.5z" />
      <path {...cap} d="M13 8l4 4" />
      <path {...cap} d="M8.5 21h12" />
    </Svg>
  )
}

export function IconLine() {
  return (
    <Svg>
      <path {...cap} d="M5 19 19 5" />
    </Svg>
  )
}

export function IconArrow() {
  return (
    <Svg>
      <path {...cap} d="M5 19 19 5" />
      <path {...cap} d="M10 5h9v9" />
    </Svg>
  )
}

export function IconRect() {
  return (
    <Svg>
      <rect x="4.5" y="6" width="15" height="12" rx="1.5" />
    </Svg>
  )
}

export function IconCircle() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="7" />
    </Svg>
  )
}

export function IconTriangle() {
  return (
    <Svg>
      <path {...cap} d="M12 5 20 19H4z" />
    </Svg>
  )
}

export function IconText() {
  return (
    <Svg>
      <path {...cap} d="M5 6h14M12 6v13M8.5 19h7" />
    </Svg>
  )
}

export function IconUndo() {
  return (
    <Svg>
      <path {...cap} d="M8 8H4v4" />
      <path {...cap} d="M4.5 12a8 8 0 1 0 2-5.5L4 8" />
    </Svg>
  )
}

export function IconRedo() {
  return (
    <Svg>
      <path {...cap} d="M16 8h4v4" />
      <path {...cap} d="M19.5 12a8 8 0 1 1-2-5.5L20 8" />
    </Svg>
  )
}

export function IconTrash() {
  return (
    <Svg>
      <path {...cap} d="M5 7h14" />
      <path {...cap} d="M9 7V5h6v2" />
      <path {...cap} d="M8 7l.7 12h6.6L16 7" />
    </Svg>
  )
}

export function IconDownload() {
  return (
    <Svg>
      <path {...cap} d="M12 4v10" />
      <path {...cap} d="m8 10 4 4 4-4" />
      <path {...cap} d="M5 19h14" />
    </Svg>
  )
}

export function IconSun() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="3.25" />
      <path {...cap} d="M12 3.5v1.8M12 18.7v1.8M3.5 12h1.8M18.7 12h1.8M6 6l1.3 1.3M16.7 16.7 18 18M18 6l-1.3 1.3M7.3 16.7 6 18" />
    </Svg>
  )
}

export function IconMoon() {
  return (
    <Svg>
      <path {...cap} d="M16 14.5A6.5 6.5 0 0 1 9.5 6 6.2 6.2 0 1 0 16 14.5z" />
    </Svg>
  )
}

export function IconHelp() {
  return (
    <Svg>
      <circle cx="12" cy="12" r="8" />
      <path {...cap} d="M9.5 9.5a2.5 2.5 0 1 1 3.2 2.4c-.8.3-1.2.8-1.2 1.6V14" />
      <path {...cap} d="M12 17h.01" />
    </Svg>
  )
}

export const TOOL_ICONS = {
  freehand: IconPen,
  eraser: IconEraser,
  line: IconLine,
  arrow: IconArrow,
  rect: IconRect,
  circle: IconCircle,
  triangle: IconTriangle,
  text: IconText,
}
