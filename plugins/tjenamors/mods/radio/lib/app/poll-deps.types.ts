import type { NowPlaying, Song } from '../now-playing/now-playing.types'

/** What one poll needs from outside: ask the station, show a status line, play a favorite. */
export type PollDeps = {
  readonly fetchNowPlaying: () => Promise<NowPlaying>
  readonly showStatus: (text: string | undefined) => void
  readonly playFavorite: (song: Song) => Promise<void>
}

/** How a poll went: failed asks in a row, and when to ask next. */
export type PollResult = {
  readonly failures: number
  readonly delayMs: number
}
