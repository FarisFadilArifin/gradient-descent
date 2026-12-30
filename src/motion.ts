import { useEffect, useState, type MouseEvent, type RefObject } from 'react'

// WebKit can scroll to a replacement canvas even with a fixed-size frame.
// Only cancel an offset introduced by this render, before the next paint.
// Navigation and controls that actually moved in the document are excluded.
export function keepDiagramPosition({ currentTarget }: MouseEvent<HTMLElement>) {
  const before = currentTarget.getBoundingClientRect().top
  const scroll = window.scrollY
  requestAnimationFrame(() => {
    if (!currentTarget.isConnected) return
    const after = currentTarget.getBoundingClientRect().top
    const delta = window.scrollY - scroll
    if (delta && Math.abs(after - before + delta) < 0.5)
      window.scrollTo({ top: scroll, behavior: 'instant' })
  })
}

// Only advance a demonstration the learner can actually see. Keep the current
// step while the tab is hidden, the figure is off screen, or a fold is closed.
export function useOnScreen(ref: RefObject<Element | null>, enabled = true) {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || !enabled) {
      setVisible(false)
      return
    }
    let inView = false
    const sync = () => setVisible(inView && !document.hidden)
    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting && entry.intersectionRatio >= 0.05
        sync()
      },
      { threshold: [0, 0.05] },
    )
    observer.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      observer.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [ref, enabled])
  return enabled && visible
}

export function useReducedMotion() {
  const [reduced, set] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const pref = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => set(pref.matches)
    sync()
    pref.addEventListener('change', sync)
    return () => pref.removeEventListener('change', sync)
  }, [])
  return reduced
}
