import { STATION_NAME } from '../config/station-name'
import type { OpenOutcome } from '../open/open-outcome.types'
import { formatReply } from './format-reply'

/** The note when a favorite starts: that it is on, and how opening the radio went (nothing when not tried). */
export function formatFavoriteReply(name: string, outcome: OpenOutcome | undefined): string {
  const note = `Your favorite is on ${STATION_NAME}: ${name}.`
  return outcome ? `${note} ${formatReply(outcome)}` : note
}
