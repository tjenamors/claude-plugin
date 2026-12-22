/** The part of the engine's `$` that says where the session is drawn, `$.session.surfaces`. */
export type SurfacesHost = {
  readonly session: {
    readonly surfaces: () => Promise<readonly string[]>
  }
}
