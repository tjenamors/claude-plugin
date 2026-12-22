/** The part of the engine's `$` the mod asks the network through, `$.http.fetch`: a plain GET, nothing sent. */
export type HttpHost = {
  readonly http: {
    readonly fetch: (url: string) => Promise<{ readonly status: number; readonly ok: boolean; readonly text: string }>
  }
}
