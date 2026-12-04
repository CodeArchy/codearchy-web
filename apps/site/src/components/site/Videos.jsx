import { useState } from 'react'
import { PLAYLIST_ID, PLAYLIST_URL, SUBSCRIBE_URL, VIDEOS } from '../../lib/videos'
import { ArrowRight, PlayIcon, TagIcon, YouTubeIcon } from '../icons'

const LONG = VIDEOS.filter((v) => !v.short)
const SHORTS = VIDEOS.filter((v) => v.short)

const clock = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const month = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString('en', { month: 'short', year: 'numeric', timeZone: 'UTC' })

/**
 * YouTube, loaded only when a visitor presses play. Until then it's our own thumbnail and button,
 * so the page requests nothing from YouTube (the privacy policy promises that). It then plays from
 * youtube-nocookie.com, YouTube's privacy-enhanced mode.
 */
function Embed({ video, start = 0, inPlaylist = false, className }) {
  const params = new URLSearchParams({ autoplay: '1', rel: '0', playsinline: '1' })
  if (start) params.set('start', String(start))
  if (inPlaylist && PLAYLIST_ID) params.set('list', PLAYLIST_ID)
  return (
    <iframe
      className={className}
      src={`https://www.youtube-nocookie.com/embed/${video.youtube}?${params}`}
      title={video.title}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  )
}

function Facade({ video, onPlay, className }) {
  return (
    <button type="button" className={className} onClick={onPlay} aria-label={`Play “${video.title}”${video.duration ? ` (${video.duration})` : ''}`}>
      <img src={video.thumb} alt="" loading="lazy" decoding="async" />
      <span className="watch__play" aria-hidden="true">
        <PlayIcon />
      </span>
      {video.duration && (
        <span className="watch__badge" aria-hidden="true">
          <YouTubeIcon /> {video.duration}
        </span>
      )}
    </button>
  )
}

/** The main video, ready to play, with its chapters; the other long videos sit in a list beside it. */
function Feature() {
  const [index, setIndex] = useState(0)
  const [start, setStart] = useState(null)
  const video = LONG[index]
  const choose = (i) => {
    setIndex(i)
    setStart(null)
  }

  return (
    <div className={`watch${LONG.length > 1 ? '' : ' watch--single'}`}>
      <div className="watch__main">
        <div className="watch__player">
          {start == null ? (
            <Facade video={video} onPlay={() => setStart(0)} className="watch__facade" />
          ) : (
            <Embed key={`${video.youtube}-${start}`} video={video} start={start} inPlaylist className="watch__frame" />
          )}
        </div>
        <p className="watch__consent">Plays from YouTube when you press play, under YouTube’s privacy policy.</p>

        <div className="watch__info">
          <span className="watch__version">
            <TagIcon /> {video.version ? `v${video.version} · ` : ''}
            {month(video.date)}
          </span>
          <h3>{video.title}</h3>
          {video.summary && <p>{video.summary}</p>}
        </div>

        {video.chapters?.length > 0 && (
          <ol className="watch__chapters" aria-label="Chapters: play from here">
            {video.chapters.map((c) => (
              <li key={c.t}>
                <button type="button" className={`watch__chapter${c.new ? ' is-new' : ''}${start === c.t ? ' is-current' : ''}`} onClick={() => setStart(c.t)}>
                  <time>{clock(c.t)}</time>
                  <span>{c.label}</span>
                  {c.new && <em>New</em>}
                </button>
              </li>
            ))}
          </ol>
        )}
      </div>

      {LONG.length > 1 && (
        <aside className="watch__rail" aria-label="More videos">
          <div className="watch__rail-head">
            <strong>Walkthroughs</strong>
            <span>{LONG.length} videos</span>
          </div>
          <ol className="watch__list">
            {LONG.map((v, i) => (
              <li key={v.youtube}>
                <button type="button" className={`watch__item${i === index ? ' is-current' : ''}`} onClick={() => choose(i)} aria-current={i === index ? 'true' : undefined}>
                  <span className="watch__thumb">
                    <img src={v.thumb} alt="" loading="lazy" decoding="async" />
                    {v.duration && <span>{v.duration}</span>}
                  </span>
                  <span className="watch__item-text">
                    {v.version && <span className="watch__item-version">v{v.version}</span>}
                    <strong>{v.title}</strong>
                    <span>{month(v.date)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </aside>
      )}
    </div>
  )
}

/** Shorts, one feature each, played in place in their own vertical card. */
function Shorts() {
  const [playing, setPlaying] = useState(null)
  return (
    <div className="shorts">
      <div className="shorts__head">
        <h3>One feature at a time</h3>
        <p>Each one under a minute.</p>
      </div>
      <ul className="shorts__list">
        {SHORTS.map((v) => (
          <li key={v.youtube} className="short">
            <div className="short__screen">
              {playing === v.youtube ? (
                <Embed video={v} className="watch__frame" />
              ) : (
                <Facade video={v} onPlay={() => setPlaying(v.youtube)} className="watch__facade short__facade" />
              )}
            </div>
            <strong>{v.title}</strong>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** Videos from the CodeArchy playlist: walkthroughs first, then Shorts. */
export default function Videos() {
  if (!VIDEOS.length) return null
  return (
    <section className="section" id="videos">
      <div className="container">
        <div className="watch__top reveal">
          <div className="section-head">
            <p className="eyebrow">Watch</p>
            <h2>See it on real code</h2>
            <p>Every release gets a walkthrough on a well-known open-source project. Jump straight to the part you care about.</p>
          </div>
          {(PLAYLIST_URL || SUBSCRIBE_URL) && (
            <div className="watch__actions">
              {PLAYLIST_URL && (
                <a className="btn btn--secondary btn--small" href={PLAYLIST_URL} target="_blank" rel="noopener noreferrer">
                  <YouTubeIcon /> The playlist on YouTube
                </a>
              )}
              {SUBSCRIBE_URL && (
                <a className="start__link" href={SUBSCRIBE_URL} target="_blank" rel="noopener noreferrer">
                  Subscribe for the next release <ArrowRight />
                </a>
              )}
            </div>
          )}
        </div>
        {LONG.length > 0 && (
          <div className="reveal">
            <Feature />
          </div>
        )}
        {SHORTS.length > 0 && (
          <div className="reveal">
            <Shorts />
          </div>
        )}
      </div>
    </section>
  )
}
