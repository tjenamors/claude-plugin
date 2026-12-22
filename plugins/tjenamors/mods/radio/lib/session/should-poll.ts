import type { RadioOptions } from '../config/radio-options.types'
import type { SessionShape } from './session-shape.types'

/**
 * Asks the station what is on air only when the person turned on the status line or named a favorite, and
 * only in a session someone sits in (never `claude -p` or a headless job).
 */
export function shouldPoll({ isNowPlaying, favorites }: RadioOptions, { isInteractive }: SessionShape): boolean {
  return isInteractive && (isNowPlaying || favorites.length > 0)
}
