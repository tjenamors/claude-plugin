/** The mod's settings, read from its manifest's `userConfig`. */
export type RadioOptions = {
  /** Open the radio when an interactive session starts. Off unless the person turns it on. */
  readonly isAutostart: boolean
  /** Show the song on air in the status line. Off unless the person turns it on. */
  readonly isNowPlaying: boolean
  /** Songs that open the radio when they start: at most three, one recommended. */
  readonly favorites: readonly string[]
}
