import { useEffect, useRef, useState } from 'react'
import CHAPTERS from '../../data/chapters.json'
import { PauseIcon, PlayIcon } from '../icons'

const reduced = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/**
 * The product demo, playing like a GIF (muted, looping, inline) but sharper and lighter,
 * with chapters: the current one is highlighted, and choosing one jumps there.
 * With reduced motion it waits on its poster until played.
 * It's recorded once per theme from one script, so switching the theme swaps in the other
 * recording at the same moment, still playing or paused as it was.
 */
export default function DemoPlayer({ theme }) {
  const data = CHAPTERS[theme] ?? CHAPTERS.dark
  const video = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  // Where to pick up after a theme switch, and whether to play (false once the visitor pauses).
  const resume = useRef({ at: 0, play: !reduced() })

  useEffect(() => {
    const v = video.current
    if (!v) return
    if (resume.current.at) v.currentTime = resume.current.at
    const onTime = () => setTime(v.currentTime)
    const onPlay = () => setPlaying(true)
    const onPause = () => setPlaying(false)
    v.addEventListener('timeupdate', onTime)
    v.addEventListener('play', onPlay)
    v.addEventListener('pause', onPause)
    if (resume.current.play) v.play().catch(() => undefined)
    return () => {
      resume.current.at = v.currentTime
      v.removeEventListener('timeupdate', onTime)
      v.removeEventListener('play', onPlay)
      v.removeEventListener('pause', onPause)
    }
  }, [theme])

  const current = data.chapters.findIndex((c, i) => time >= c.start && (i === data.chapters.length - 1 ? true : time < data.chapters[i + 1].start))
  const seek = (c) => {
    const v = video.current
    if (!v) return
    v.currentTime = c.start + 0.05
    resume.current.play = true
    v.play().catch(() => undefined)
  }
  const toggle = () => {
    const v = video.current
    if (!v) return
    resume.current.play = v.paused
    if (v.paused) v.play().catch(() => undefined)
    else v.pause()
  }
  const chapter = data.chapters[current]
  const progress = chapter ? Math.min(1, Math.max(0, (time - chapter.start) / (chapter.end - chapter.start))) : 0

  return (
    <figure className="demo">
      <div className="demo__window">
        <div className="demo__bar" aria-hidden="true">
          <span />
          <span />
          <span />
          <em>CodeArchy · acme-shop</em>
        </div>
        <div className="demo__screen">
          <video
            key={theme}
            ref={video}
            className="demo__video"
            src={`/assets/demo/demo-${theme}.mp4`}
            poster={`/assets/demo/demo-poster-${theme}.webp`}
            muted
            loop
            playsInline
            preload="metadata"
            width="1440"
            height="810"
            aria-label="CodeArchy in action: the map of a repository, who owns each part, how much AI wrote, where the risk is, a request traced end to end, and a guided tour"
          />
          <button type="button" className={`demo__toggle${playing ? '' : ' is-paused'}`} onClick={toggle} aria-label={playing ? 'Pause the demo' : 'Play the demo'}>
            {playing ? <PauseIcon /> : <PlayIcon />}
          </button>
        </div>
      </div>
      <figcaption className="demo__chapters" aria-label="Jump to a part of the demo">
        {data.chapters.map((c, i) => (
          <button key={c.id} type="button" className={`demo__chapter${i === current ? ' is-current' : ''}`} onClick={() => seek(c)} aria-current={i === current ? 'true' : undefined}>
            <span className="demo__chapter-label">{c.label}</span>
            <span className="demo__chapter-track" aria-hidden="true">
              <span style={{ transform: `scaleX(${i === current ? progress : i < current ? 1 : 0})` }} />
            </span>
          </button>
        ))}
      </figcaption>
    </figure>
  )
}
