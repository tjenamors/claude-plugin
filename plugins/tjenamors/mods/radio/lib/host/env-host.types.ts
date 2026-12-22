/** The part of the engine's `$` that reads the environment, `$.env.get`. */
export type EnvHost = {
  readonly env: {
    readonly get: (name: string) => Promise<string | undefined>
  }
}
