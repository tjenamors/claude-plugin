/** The part of the engine's `$.clock` that schedules, `$.clock.after`; a reload cancels what is pending. */
export type TimerHost = {
  readonly clock: {
    readonly after: (ms: number, fn: () => void) => unknown
  }
}
