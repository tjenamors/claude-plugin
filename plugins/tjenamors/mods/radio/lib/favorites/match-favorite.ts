import type { Song } from '../now-playing/now-playing.types'
import { normalizeSongText } from './normalize-song-text'

/**
 * The favorite this song is, if any: one written as the song's title or as "Artist - Title", ignoring case,
 * spacing and the kind of dash. Never part of a name, so an artist alone does not match all their songs.
 */
export function matchFavorite(favorites: readonly string[], song: Song): string | undefined {
  const names = new Set([normalizeSongText(song.title), normalizeSongText(`${song.artist} - ${song.title}`)])
  return favorites.find((favorite) => names.has(normalizeSongText(favorite)))
}
