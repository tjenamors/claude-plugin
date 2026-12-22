import type { RadioOptions } from '../config/radio-options.types'
import type { SessionShape } from './session-shape.types'

/** Opens on start only when asked to, and only in a session someone sits in (not `claude -p`). */
export function shouldAutostart({ isAutostart }: RadioOptions, { isInteractive }: SessionShape): boolean {
  return isAutostart && isInteractive
}
