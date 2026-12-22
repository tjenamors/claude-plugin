/** One song on air, as the station reports it. Times in seconds; `playedAt` since the epoch. */
export type Song = {
  readonly id: string
  readonly artist: string
  readonly title: string
  readonly playedAt: number
  readonly elapsed: number
  readonly remaining: number
}

/** What the station is doing now: on air or not, and the song when there is one. */
export type NowPlaying = {
  readonly isOnline: boolean
  readonly song: Song | undefined
}
