/**
 * Runs `fn` and, while it rejects with an error that `when(error)` accepts, waits the next of `delays` (ms) through
 * `sleep(ms)` and runs it again. Resolves to the first success; rejects with an error `when` refuses, or with the last
 * error once the delays run out.
 */
export async function retry(fn, { when, delays, sleep }) {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fn()
    } catch (error) {
      if (attempt >= delays.length || !when(error)) throw error
      await sleep(delays[attempt])
    }
  }
}
