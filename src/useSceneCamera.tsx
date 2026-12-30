import { useLayoutEffect, useRef, useState, type KeyboardEventHandler, type PointerEvent } from 'react'
import { Hand, Plus, Minus, RotateCcw } from 'lucide-react'
import { startCamera, near, far, zoomAt, unproject, type XY, type Camera } from './camera'
import './camera.css'

type Surface = HTMLCanvasElement | SVGSVGElement
type Finger = { p: XY; moved: boolean; pan: boolean }
function position(el: Surface, e: { clientX: number; clientY: number }): XY {
  const r = el.getBoundingClientRect()
  return [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5]
}
export function useSceneCamera<T extends Surface>(
  onPick?: (p: XY) => void,
  keys?: KeyboardEventHandler<T>,
) {
  const ref = useRef<T>(null)
  const state = useRef(startCamera)
  const [camera, render] = useState(startCamera)
  const [pan, move] = useState(false)
  const fingers = useRef(new Map<number, Finger>())
  function set(next: Camera) {
    state.current = next
    render(next)
    if (next.zoom <= 1) move(false)
  }
  function reset() {
    set(startCamera)
    fingers.current.clear()
  }
  function magnify(factor: number) {
    set(zoomAt(state.current, state.current.zoom * factor))
  }
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    function wheel(event: Event) {
      const e = event as WheelEvent
      if (!el || !e.deltaY || e.altKey || e.shiftKey) return
      const c = state.current
      // Keep ordinary page scrolling available on unfocused inline diagrams.
      // Trackpad pinch (ctrl-wheel) and wheel on a focused scene zoom in place.
      if (!e.ctrlKey && document.activeElement !== el && !el.closest(':fullscreen') && c.zoom === 1)
        return
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 480 : 1)
      const zoom =
        c.zoom * Math.exp(-Math.max(-0.4, Math.min(0.4, delta * (e.ctrlKey ? 0.008 : 0.0025))))
      const next = zoomAt(c, zoom, position(el, e))
      if (next.zoom === c.zoom && !e.ctrlKey) return
      e.preventDefault()
      set(next)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])
  function end(e: PointerEvent<T>) {
    const f = fingers.current.get(e.pointerId)
    fingers.current.delete(e.pointerId)
    if (!f || f.moved || f.pan || e.type !== 'pointerup' || !onPick) return
    const p = unproject(state.current, position(e.currentTarget, e))
    if (p.every((n) => n >= 0 && n <= 1)) onPick(p)
  }
  const events = {
    ref,
    tabIndex: 0,
    'aria-description':
      'Drag to rotate. Pinch to zoom or focus and scroll. Plus and minus zoom. Shift-drag to pan. Home resets the camera.',
    'data-pan': pan,
    title: 'Drag to rotate · Click then scroll to zoom · Shift-drag to pan · Double-click to reset',
    onDoubleClick: reset,
    onKeyDown: ((e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const c = state.current
      const d = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key)
      if (e.key === 'Home' || e.key === '0') reset()
      else if (e.key === '+' || e.key === '=') magnify(1.25)
      else if (e.key === '-') magnify(0.8)
      else if (d >= 0 && (e.shiftKey || !keys || pan)) {
        const dx = [-1, 1, 0, 0][d],
          dy = [0, 0, 1, -1][d]
        if (pan && !e.shiftKey) set(zoomAt(c, c.zoom, [0, 0], [dx * 0.08, -dy * 0.08]))
        else set({ ...c, yaw: c.yaw + dx * 0.18, pitch: c.pitch + dy * 0.18 })
      } else {
        keys?.(e)
        return
      }
      e.preventDefault()
    }) as KeyboardEventHandler<T>,
    onPointerDown: (e: PointerEvent<T>) => {
      const m = fingers.current
      if (e.button !== 0 || m.size >= 2) return
      const el = e.currentTarget
      el.focus({ preventScroll: true })
      el.setPointerCapture(e.pointerId)
      m.set(e.pointerId, { p: position(el, e), moved: false, pan: pan || e.shiftKey })
      if (m.size === 2) m.forEach((f) => (f.moved = true))
    },
    onPointerMove: (e: PointerEvent<T>) => {
      const m = fingers.current,
        f = m.get(e.pointerId)
      if (!f) return
      const el = e.currentTarget,
        p = position(el, e),
        prev = f.p
      const dx = (p[0] - prev[0]) * el.clientWidth,
        dy = (p[1] - prev[1]) * el.clientHeight
      if (!f.moved && Math.hypot(dx, dy) < 3) return
      f.moved = true
      f.p = p
      const c = state.current
      if (m.size === 2) {
        const other = Array.from(m.values()).find((t) => t !== f)!.p
        const dist = (v: XY) =>
          Math.max(
            4,
            Math.hypot((other[0] - v[0]) * el.clientWidth, (other[1] - v[1]) * el.clientHeight),
          )
        const mid = (v: XY): XY => [(v[0] + other[0]) / 2, (v[1] + other[1]) / 2]
        set(zoomAt(c, (c.zoom * dist(p)) / dist(prev), mid(prev), mid(p)))
      } else if (f.pan) set(zoomAt(c, c.zoom, prev, p))
      else {
        const k = (Math.PI * 1.7) / Math.max(275, el.clientWidth)
        set({ ...c, yaw: c.yaw - dx * k, pitch: c.pitch + dy * k })
      }
    },
    onPointerUp: end,
    onPointerCancel: end,
    onLostPointerCapture: end,
  }
  const dirty = !!(camera.yaw || camera.pitch || camera.zoom !== 1 || camera.x || camera.y)
  const controls = (
    <div className="cameraStrip">
      <span>
        {pan
          ? 'Drag to pan'
          : camera.zoom > 1
            ? 'Drag to rotate · Shift-drag to pan'
            : 'Drag to rotate · Click then scroll to zoom'}
      </span>
      <div role="group" aria-label="Camera controls">
        <button
          disabled={camera.zoom <= 1}
          type="button"
          title="Pan mode"
          aria-label="Pan mode"
          aria-pressed={pan}
          onClick={() => move(!pan)}
        >
          <Hand />
        </button>
        <button
          type="button"
          aria-label="Zoom out"
          title="Zoom out (−)"
          disabled={camera.zoom <= near}
          onClick={() => magnify(0.8)}
        >
          <Minus />
        </button>
        <button
          type="button"
          className="zoomReadout"
          aria-label="Reset zoom"
          title="Reset zoom"
          onClick={() => set(zoomAt(camera, 1))}
        >
          {Math.round(camera.zoom * 100)}%
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          title="Zoom in (+)"
          disabled={camera.zoom >= far}
          onClick={() => magnify(1.25)}
        >
          <Plus />
        </button>
        <button
          disabled={!dirty}
          className="resetOrbit"
          type="button"
          aria-label="Reset camera"
          title="Reset camera (Home)"
          onClick={reset}
        >
          <RotateCcw />
        </button>
      </div>
    </div>
  )
  return { events, controls, camera, state }
}
