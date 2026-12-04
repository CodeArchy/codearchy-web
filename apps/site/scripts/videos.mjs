#!/usr/bin/env node
/**
 * Syncs the home page's videos from the CodeArchy YouTube playlist:
 *
 *   npm run videos          (in apps/site, or `pnpm videos:sync` at the root)
 *
 * It reads the playlist's public feed (no API key), works out which videos are Shorts and how long
 * each one is, takes chapters from the descriptions ("0:00 Intro" lines; "NEW: …" marks a new
 * feature), downloads each thumbnail to public/assets/videos/yt/ so visitors never fetch it from
 * YouTube, and writes src/data/videos.json. Commit both.
 *
 * Every video in the playlist is written; src/data/videos.config.js decides which ones show
 * (`exclude`) and can change their text (`overrides`), without syncing again.
 * YouTube's feed lists the 15 newest videos of a playlist.
 */
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import config from '../src/data/videos.config.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const thumbDir = join(root, 'public/assets/videos/yt')
const outFile = join(root, 'src/data/videos.json')
const UA = 'Mozilla/5.0 (codearchy.com video sync)'

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))
  return m ? decode(m[1]).trim() : ''
}

async function get(url, as = 'text') {
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'en' }, signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`${res.status} for ${url}`)
  return as === 'buffer' ? Buffer.from(await res.arrayBuffer()) : res.text()
}

/** oEmbed for a /shorts/ link reports a portrait size for a Short and a landscape one otherwise. */
async function isShort(id) {
  try {
    const o = JSON.parse(await get(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/shorts/${id}`)}`))
    return o.height > o.width
  } catch {
    return false
  }
}

/** The watch page carries the length; it's a nice-to-have, so a failure just leaves it out. */
async function seconds(id) {
  try {
    const html = await get(`https://www.youtube.com/watch?v=${id}`)
    const s = html.match(/"lengthSeconds":"(\d+)"/)?.[1]
    if (s) return Number(s)
    const ms = html.match(/"approxDurationMs":"(\d+)"/)?.[1]
    return ms ? Math.round(Number(ms) / 1000) : null
  } catch {
    return null
  }
}

const clock = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}` : `${Math.floor(s / 60)}`) + `:${String(s % 60).padStart(2, '0')}`
const toSeconds = (t) => t.split(':').reduce((a, n) => a * 60 + Number(n), 0)

function chapters(description) {
  const list = []
  for (const line of description.split('\n')) {
    const m = line.trim().match(/^((?:\d+:)?\d{1,2}:\d{2})\s+[-–—]?\s*(.+)$/)
    if (!m) continue
    const isNew = /^new\s*[:–-]\s*/i.test(m[2])
    list.push({ t: toSeconds(m[1]), label: m[2].replace(/^new\s*[:–-]\s*/i, '').trim(), ...(isNew ? { new: true } : {}) })
  }
  // YouTube needs at least three, starting at 0:00; anything else is a stray timestamp.
  return list.length >= 3 && list[0].t === 0 ? list : []
}

/**
 * Downloads the largest thumbnail, as WebP when cwebp is installed. The name carries a hash of the
 * image, because the server caches /assets/ for a year: a new thumbnail on YouTube gets a new name.
 */
async function thumbnail(id) {
  for (const size of ['maxresdefault', 'sddefault', 'hqdefault']) {
    let image
    try {
      image = await get(`https://i.ytimg.com/vi/${id}/${size}.jpg`, 'buffer')
    } catch {
      continue // Not every size exists for every video: try the next.
    }
    let file = join(thumbDir, `${id}.jpg`)
    writeFileSync(file, image)
    try {
      const webp = join(thumbDir, `${id}.webp`)
      execFileSync('cwebp', ['-quiet', '-q', '78', '-resize', '1280', '0', file, '-o', webp])
      rmSync(file)
      file = webp
    } catch {
      // No cwebp here: the JPEG will do.
    }
    const ext = file.slice(file.lastIndexOf('.'))
    const name = `${id}-${createHash('sha256').update(readFileSync(file)).digest('hex').slice(0, 8)}${ext}`
    renameSync(file, join(thumbDir, name))
    return `/assets/videos/yt/${name}`
  }
  throw new Error(`no thumbnail for ${id}`)
}

const feed = await get(`https://www.youtube.com/feeds/videos.xml?playlist_id=${config.playlist}`)
const entries = feed.split('<entry>').slice(1)
if (!entries.length) throw new Error('The playlist feed has no videos: is the playlist public?')

rmSync(thumbDir, { recursive: true, force: true })
mkdirSync(thumbDir, { recursive: true })

const videos = []
for (const entry of entries) {
  const id = tag(entry, 'yt:videoId')
  const title = tag(entry, 'title').replace(/\s*#\w+/g, '').trim()
  const description = tag(entry, 'media:description')
  const [short, length, thumb] = await Promise.all([isShort(id), seconds(id), thumbnail(id)])
  videos.push({
    youtube: id,
    title,
    date: tag(entry, 'published').slice(0, 10),
    short,
    duration: length ? clock(length) : '',
    version: `${title}\n${description}`.match(/CodeArchy (\d+\.\d+(?:\.\d+)?)\b/)?.[1] ?? '',
    summary: description.split(/\n\s*\n/)[0].replace(/\s+/g, ' ').trim(),
    thumb,
    chapters: short ? [] : chapters(description),
  })
  console.log(`${id}  ${short ? 'short' : 'video'}  ${length ?? '?'}s  ${title}`)
}

writeFileSync(
  outFile,
  JSON.stringify(
    {
      $comment: 'Written by `npm run videos` from the YouTube playlist: run it again rather than editing this. Choose what shows, and change titles, in videos.config.js.',
      playlist: config.playlist,
      channel: config.channel,
      videos,
    },
    null,
    2
  ) + '\n'
)
const thumbs = readdirSync(thumbDir).length
console.log(`\n${videos.length} videos → src/data/videos.json, ${thumbs} thumbnails → public/assets/videos/yt/`)
