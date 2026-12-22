import { STATION_NAME } from '../config/station-name'
import type { NowPlaying } from './now-playing.types'
import { songName } from './song-name'

/** The status line for what is on air, or `undefined` (which clears it) when nothing is. */
export function formatStatus({ song }: NowPlaying): string | undefined {
  return song ? `♪ ${STATION_NAME}: ${songName(song)}` : undefined
}
