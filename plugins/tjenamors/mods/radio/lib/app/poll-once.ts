import type { RadioOptions } from '../config/radio-options.types'
import { isFreshPlay } from '../favorites/is-fresh-play'
import { matchFavorite } from '../favorites/match-favorite'
import { formatStatus } from '../now-playing/format-status'
import { nextPollDelay } from '../now-playing/next-poll-delay'
import type { NowPlaying } from '../now-playing/now-playing.types'
import type { PollDeps, PollResult } from './poll-deps.types'

/**
 * One look at the station: show what is on air (when the status line is on), play a favorite that has just
 * started, and say when to look again. Never rejects: a failed ask clears the line and backs off.
 */
export async function pollOnce(
  deps: PollDeps,
  { isNowPlaying, favorites }: RadioOptions,
  failures: number,
): Promise<PollResult> {
  let nowPlaying: NowPlaying
  try {
    nowPlaying = await deps.fetchNowPlaying()
  } catch {
    if (isNowPlaying) deps.showStatus(undefined)
    return { failures: failures + 1, delayMs: nextPollDelay(undefined, failures + 1) }
  }
  if (isNowPlaying) deps.showStatus(formatStatus(nowPlaying))
  const { song } = nowPlaying
  if (song && isFreshPlay(song) && matchFavorite(favorites, song)) {
    await deps.playFavorite(song).catch(() => undefined)
  }
  return { failures: 0, delayMs: nextPollDelay(nowPlaying, 0) }
}
