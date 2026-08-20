import { useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useLocation, useOutlet } from 'react-router-dom'

export default function AnimatedOutlet() {
  const location = useLocation()
  const element = useOutlet()
  const [renderedElement, setRenderedElement] = useState(element)
  const transitionRef = useRef(null)

  useLayoutEffect(() => {
    if (typeof document.startViewTransition !== 'function') {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- fallback swap when the browser has no View Transitions support
      setRenderedElement(element)
      return
    }
    // Fast successive navigations can start a transition before the previous
    // one finished; skip the stale one instead of letting it throw.
    transitionRef.current?.skipTransition()
    transitionRef.current = document.startViewTransition(() => {
      flushSync(() => setRenderedElement(element))
    })
    // Only re-run on navigation, not on every re-render of the matched route element.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location])

  return renderedElement
}
