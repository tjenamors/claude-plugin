/**
 * How often the mod asks the station what is on air. The station's answer is cached for 15 seconds, so
 * asking more often learns nothing; a song rarely runs past two minutes without a check.
 */
export const POLL_TIMING = {
  minMs: 15_000,
  maxMs: 120_000,
  afterSongMs: 3_000,
  offAirMs: 60_000,
  firstRetryMs: 30_000,
  maxRetryMs: 300_000,
} as const
