import type { RadioOptions } from '../config/radio-options.types'
import { fetchNowPlaying } from '../host/fetch-now-playing'
import type { HttpHost } from '../host/http-host.types'
import type { StatusHost } from '../host/status-host.types'
import type { TimerHost } from '../host/timer-host.types'
import type { SessionShape } from '../session/session-shape.types'
import { shouldPoll } from '../session/should-poll'
import { playFavorite, type FavoriteHost } from './play-favorite'
import type { PollDeps } from './poll-deps.types'
import { pollOnce } from './poll-once'

/** What polling needs from the engine. */
export type PollHost = FavoriteHost & HttpHost & StatusHost & TimerHost

/**
 * Starts looking at the station when a setting needs it, each look scheduling the next on the host's clock
 * (a reload of the mod cancels the pending one and starts afresh). Returns at once and never throws; a status
 * line left from before the status line was turned off is cleared.
 */
export function startPolling(
  $: PollHost,
  options: RadioOptions,
  session: SessionShape,
  random: () => number = Math.random,
): void {
  if (!options.isNowPlaying) $.ui.status(undefined)
  if (!shouldPoll(options, session)) return
  const deps: PollDeps = {
    fetchNowPlaying: () => fetchNowPlaying($),
    showStatus: (text) => $.ui.status(text),
    playFavorite: (song) => playFavorite($, song, random),
  }
  const look = async (failures: number): Promise<void> => {
    try {
      const { failures: now, delayMs } = await pollOnce(deps, options, failures)
      $.clock.after(delayMs, () => void look(now))
    } catch {
      // The host refused the timer: stop looking. /tjenamors:radio still works.
    }
  }
  void look(0)
}
