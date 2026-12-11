import { useEffect, useRef } from 'react'

/**
 * A short demo clip, recorded in the site's current theme (dark or light): plays (muted, looping)
 * while it's on screen, pauses when it isn't; still with reduced motion.
 * Switching the theme swaps in the other recording, which picks up where this one is.
 */
export default function Clip({ id, label, theme }) {
  const ref = useRef(null)
  const at = useRef(0)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (at.current) v.currentTime = at.current
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => undefined)
        else v.pause()
      },
      { threshold: 0.45 }
    )
    io.observe(v)
    return () => {
      at.current = v.currentTime
      io.disconnect()
    }
  }, [theme])
  const name = `/assets/demo/clip-${id}-${theme}`
  return (
    <div className="clip">
      <video key={theme} ref={ref} src={`${name}.mp4`} poster={`${name}.webp`} muted loop playsInline preload="none" width="1440" height="810" aria-label={label} />
    </div>
  )
}
