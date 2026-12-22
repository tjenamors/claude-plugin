import type { OpenOutcome } from '../open/open-outcome.types'

/** The mod's one action: try to open the radio, and hand back how it went. */
export type Radio = {
  readonly attempt: () => Promise<OpenOutcome>
}
