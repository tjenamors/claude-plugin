import { FRESH_PLAY_SECONDS } from '../config/fresh-play'
import type { Song } from '../now-playing/now-playing.types'

/** True while a song has only just started: a session that starts mid-song does not open the radio for it. */
export function isFreshPlay({ elapsed }: Song): boolean {
  return elapsed <= FRESH_PLAY_SECONDS
}
