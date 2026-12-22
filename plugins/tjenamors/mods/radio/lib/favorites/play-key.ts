import type { Song } from '../now-playing/now-playing.types'

/** Names one play of one song: the same song played again later is another play. */
export function playKey({ id, playedAt }: Song): string {
  return `${id}@${playedAt}`
}
