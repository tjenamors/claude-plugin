import { STDERR_LIMIT } from '../config/stderr-limit'
import type { RunResult } from '../process/run-command.types'

/** Says, in one line, which program failed with which code, and the first line it wrote to stderr. */
export function describeExit(argv: readonly string[], { exitCode, stderr }: RunResult): string {
  const head = `${argv[0]} exited with code ${exitCode}`
  const detail = stderr.trim().split('\n', 1).join('').trim().slice(0, STDERR_LIMIT)
  return detail === '' ? head : `${head}: ${detail}`
}
