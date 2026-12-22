/** How a program ended: its exit status and what it wrote. */
export type RunResult = {
  readonly exitCode: number
  readonly stdout: string
  readonly stderr: string
}

/**
 * Runs one program by its argument vector (no shell) and resolves once it exits.
 * The one port to the host: everything that starts a process takes it injected.
 */
export type RunCommand = (argv: readonly string[]) => Promise<RunResult>
