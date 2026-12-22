import { STATION_NAME } from '../config/station-name'
import type { OpenOutcome } from '../open/open-outcome.types'

/** The line the person reads after /tjenamors:radio. It always carries the URL, so a failure can be opened by hand. */
export function formatReply(outcome: OpenOutcome): string {
  return outcome.isOpened
    ? `Opened ${STATION_NAME} in your browser: ${outcome.url}`
    : `Could not open a browser (${outcome.reason}). Open ${STATION_NAME} yourself: ${outcome.url}`
}
