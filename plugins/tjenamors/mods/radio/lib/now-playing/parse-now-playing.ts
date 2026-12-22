import { isRecord } from '../util/is-record'
import type { NowPlaying, Song } from './now-playing.types'

const text = (value: unknown): string => (typeof value === 'string' ? value : '')
const seconds = (value: unknown): number => (typeof value === 'number' && value > 0 ? value : 0)

const readSong = (nowPlaying: unknown): Song | undefined => {
  if (!isRecord(nowPlaying) || !isRecord(nowPlaying['song'])) return undefined
  const song = nowPlaying['song']
  const id = text(song['id'])
  const title = text(song['title'])
  if (!id || !title) return undefined
  return {
    id,
    artist: text(song['artist']),
    title,
    playedAt: seconds(nowPlaying['played_at']),
    elapsed: seconds(nowPlaying['elapsed']),
    remaining: seconds(nowPlaying['remaining']),
  }
}

/**
 * Reads the station's now-playing answer (AzuraCast's `/api/nowplaying/<station>`): only the fields the mod
 * shows or matches on. Throws on anything that is not a JSON object; an offline station has no song.
 */
export function parseNowPlaying(body: string): NowPlaying {
  const data: unknown = JSON.parse(body)
  if (!isRecord(data)) throw new TypeError('now playing: not an object')
  const isOnline = data['is_online'] === true
  return { isOnline, song: isOnline ? readSong(data['now_playing']) : undefined }
}
