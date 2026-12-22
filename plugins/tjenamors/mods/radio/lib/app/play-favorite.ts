import { CLAIM_TIMING } from '../config/claim-timing'
import { playKey } from '../favorites/play-key'
import { claimFavoritePlay } from '../host/claim-favorite-play'
import type { SleepHost } from '../host/sleep-host.types'
import type { StateHost } from '../host/state-host.types'
import type { StoreHost } from '../host/store-host.types'
import type { ToastHost } from '../host/toast-host.types'
import { wasRadioOpened } from '../host/was-radio-opened'
import type { Song } from '../now-playing/now-playing.types'
import { songName } from '../now-playing/song-name'
import { formatFavoriteReply } from '../reply/format-favorite-reply'
import { openAndRemember } from './open-and-remember'
import type { RadioHost } from './radio-host.types'

/** What playing a favorite needs from the engine. */
export type FavoriteHost = RadioHost & StateHost & StoreHost & SleepHost & ToastHost

/**
 * A favorite just started. The one session that claims this play tells the person, and opens the radio unless
 * it already did (a second tab would play the stream twice). A session that already opened the radio claims
 * without waiting, so it usually wins over sessions that notice the song at about the same moment; one that
 * noticed it seconds earlier (each session polls on its own schedule) can still claim it first.
 */
export async function playFavorite($: FavoriteHost, song: Song, random: () => number = Math.random): Promise<void> {
  const jitterMs = (await wasRadioOpened($)) ? 0 : CLAIM_TIMING.jitterMs
  if (!(await claimFavoritePlay($, playKey(song), jitterMs, random))) return
  const outcome = (await wasRadioOpened($)) ? undefined : await openAndRemember($)
  $.ui.toast(formatFavoriteReply(songName(song), outcome))
}
