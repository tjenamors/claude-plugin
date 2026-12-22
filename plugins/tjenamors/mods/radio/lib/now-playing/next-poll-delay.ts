import { POLL_TIMING } from '../config/poll-timing'
import type { NowPlaying } from './now-playing.types'

/**
 * When to ask the station next: just after the current song ends, within bounds; a minute when nothing is on
 * air; after `failures` failed asks in a row, a doubling back-off from 30 seconds to 5 minutes.
 */
export function nextPollDelay(nowPlaying: NowPlaying | undefined, failures: number): number {
  const { minMs, maxMs, afterSongMs, offAirMs, firstRetryMs, maxRetryMs } = POLL_TIMING
  if (failures > 0) return Math.min(firstRetryMs * 2 ** (failures - 1), maxRetryMs)
  const song = nowPlaying?.song
  if (!song) return offAirMs
  return Math.min(Math.max(song.remaining * 1000 + afterSongMs, minMs), maxMs)
}
