/** What came of trying to open a URL: opened, or not and why. The URL travels along for the reply. */
export type OpenOutcome =
  | { readonly isOpened: true; readonly url: string }
  | { readonly isOpened: false; readonly url: string; readonly reason: string }
