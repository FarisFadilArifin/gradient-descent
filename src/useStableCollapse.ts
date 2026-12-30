import { useEffect, useRef } from 'react'

// A browser clamps scrollY immediately when closing a disclosure makes the
// document shorter than the viewport's bottom edge. Keep just that edge until
// the reader scrolls up. Never restore an old scroll position after navigation.
export function useStableCollapse(route: string) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const page = root.current!
    let bottom = 0
    function clear() {
      bottom = 0
      page.style.removeProperty('min-height')
      window.removeEventListener('scroll', release)
      window.removeEventListener('resize', clear)
    }
    function release() {
      if (window.scrollY <= 0) return clear()
      const edge = Math.ceil(window.scrollY + window.innerHeight)
      if (edge < bottom) {
        bottom = edge
        page.style.minHeight = bottom + 'px'
      }
    }
    function capture(event: MouseEvent) {
      const target = event.target
      if (!(target instanceof Element) || target.closest('dialog') || window.scrollY <= 0) return
      if (!target.closest('details[open] > summary, button[aria-expanded="true"]')) return
      bottom = Math.ceil(window.scrollY + window.innerHeight)
      page.style.minHeight = bottom + 'px'
      window.addEventListener('scroll', release, { passive: true })
      window.addEventListener('resize', clear)
    }
    page.addEventListener('click', capture, true)
    return () => {
      page.removeEventListener('click', capture, true)
      clear()
    }
  }, [route])
  return root
}
