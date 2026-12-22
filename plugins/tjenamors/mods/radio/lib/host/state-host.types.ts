/** The mod's session flags in `$.state`: whether autostart already ran, and whether the radio was opened. */
export type StateKey = 'radioAutostartClaimed' | 'radioOpened'

/** The part of the engine's `$.state` the mod uses: booleans for the session, optionally written only if unchanged. */
export type StateHost = {
  readonly state: {
    readonly get: (ref: { readonly plugin: 'tjenamors'; readonly key: StateKey }) =>
      Promise<{ readonly value: boolean | undefined; readonly version: number }>
    readonly set: (
      ref: { readonly plugin: 'tjenamors'; readonly key: StateKey },
      value: boolean,
      options?: { readonly ifVersion: number },
    ) => Promise<{ readonly isSet: boolean }>
  }
}
