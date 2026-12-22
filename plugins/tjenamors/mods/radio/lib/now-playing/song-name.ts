import type { Song } from './now-playing.types'

/** A song as a person reads it: "Artist – Title", or the title alone when there is no artist. */
export function songName({ artist, title }: Song): string {
  return artist ? `${artist} – ${title}` : title
}
