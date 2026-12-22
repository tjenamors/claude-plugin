/** The part of the engine's `$` that shows a passing note, `$.ui.toast`. */
export type ToastHost = {
  readonly ui: {
    readonly toast: (text: string) => void
  }
}
