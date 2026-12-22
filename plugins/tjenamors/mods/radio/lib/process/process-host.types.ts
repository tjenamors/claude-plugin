import type { RunResult } from './run-command.types'

/** The part of the engine's `$` the mod uses, `$.process.run`, narrowed so tests can stand in for it. */
export type ProcessHost = {
  readonly process: {
    readonly run: (argv: readonly string[], init?: { readonly timeoutMs?: number }) => Promise<RunResult>
  }
}
