/**
 * Settles as `work` does, or rejects with `message` once `sleep(ms)` ends first (a wait that fails ends it too).
 * The sleep is injected (the host's clock), so the limit is testable and runs on the engine's time.
 */
export function withTimeout<T>(
  work: Promise<T>,
  sleep: (ms: number) => Promise<void>,
  ms: number,
  message: string,
): Promise<T> {
  const limit = sleep(ms).then(
    () => Promise.reject(new Error(message)),
    () => Promise.reject(new Error(message)),
  )
  return Promise.race([work, limit])
}
