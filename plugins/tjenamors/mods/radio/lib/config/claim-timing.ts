/**
 * How sessions agree on which of them opens the radio for a favorite: each waits a random part of `jitterMs`
 * before looking, then `settleMs` after writing its claim, and only the claim still standing wins.
 */
export const CLAIM_TIMING = { jitterMs: 1_500, settleMs: 500 } as const
