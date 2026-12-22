import { FETCH_TIMEOUT_MS } from '../config/fetch-timeout'
import { NOW_PLAYING_URL } from '../config/now-playing-url'
import type { NowPlaying } from '../now-playing/now-playing.types'
import { parseNowPlaying } from '../now-playing/parse-now-playing'
import { withTimeout } from '../util/with-timeout'
import type { HttpHost } from './http-host.types'
import type { SleepHost } from './sleep-host.types'

/**
 * Asks the station what is on air, through the host. An error status, or no answer within 10 seconds (a dead
 * socket after sleep or a network change), rejects like a network failure, so polling backs off and goes on.
 */
export async function fetchNowPlaying($: HttpHost & SleepHost, url: string = NOW_PLAYING_URL): Promise<NowPlaying> {
  const { ok, status, text } = await withTimeout(
    $.http.fetch(url),
    (ms) => $.clock.sleep(ms),
    FETCH_TIMEOUT_MS,
    `now playing: no answer in ${FETCH_TIMEOUT_MS / 1000} s`,
  )
  if (!ok) throw new Error(`now playing: HTTP ${status}`)
  return parseNowPlaying(text)
}
