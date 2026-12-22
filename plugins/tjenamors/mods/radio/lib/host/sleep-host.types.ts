/** The part of the engine's `$.clock` that waits, `$.clock.sleep`. */
export type SleepHost = {
  readonly clock: {
    readonly sleep: (ms: number) => Promise<void>
  }
}
