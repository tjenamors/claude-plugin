/** The part of the engine's `$` that pins the mod's status line, `$.ui.status`; `undefined` clears it. */
export type StatusHost = {
  readonly ui: {
    readonly status: (text: string | undefined) => void
  }
}
