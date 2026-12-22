/** The part of the engine's `$.store` the mod uses: one entry, shared by every session on this computer. */
export type StoreHost = {
  readonly store: {
    readonly get: (key: 'radioFavoritePlay') => Promise<unknown>
    readonly set: (key: 'radioFavoritePlay', value: { readonly key: string; readonly token: string }) => Promise<void>
  }
}
