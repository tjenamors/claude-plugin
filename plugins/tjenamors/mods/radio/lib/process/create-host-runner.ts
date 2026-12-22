import type { ProcessHost } from './process-host.types'
import type { RunCommand } from './run-command.types'

/**
 * Adapts the engine's `$` to a RunCommand that never waits longer than `timeoutMs`. The engine wants
 * `$` spelled `$.noun.method(...)` where it is called, so the noun is never passed on as a value.
 */
export function createHostRunner($: ProcessHost, timeoutMs: number): RunCommand {
  return (argv) => $.process.run(argv, { timeoutMs })
}
