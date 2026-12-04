import DATA from '../data/videos.json'
import CONFIG from '../data/videos.config.js'

/** The playlist's videos minus the excluded ones, with any overrides applied (see videos.config.js). */
export const VIDEOS = DATA.videos
  .filter((v) => v.youtube && !CONFIG.exclude.includes(v.youtube))
  .map((v) => ({ ...v, ...(CONFIG.overrides[v.youtube] || {}) }))

export const PLAYLIST_URL = CONFIG.playlist ? `https://www.youtube.com/playlist?list=${CONFIG.playlist}` : ''
export const SUBSCRIBE_URL = CONFIG.channel ? `${CONFIG.channel.replace(/\/$/, '')}?sub_confirmation=1` : ''
export const PLAYLIST_ID = CONFIG.playlist
