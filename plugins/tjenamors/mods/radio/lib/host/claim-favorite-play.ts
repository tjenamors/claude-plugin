import { CLAIM_TIMING } from '../config/claim-timing'
import { isRecord } from '../util/is-record'
import type { SleepHost } from './sleep-host.types'
import type { StoreHost } from './store-host.types'

/**
 * Claims one play of a favorite for this session, so that of several sessions on this computer only one acts
 * on it. The claim lives in `$.store`, which every session shares and a reload keeps: a play already claimed is
 * never claimed again. Each session waits a random part of `jitterMs` before looking (a session given 0 looks
 * at once and so wins against the others); sessions that look at once both write, and after a settle only the
 * one whose token still stands has it. Best effort, not a lock: it narrows the race to a few milliseconds.
 */
export async function claimFavoritePlay(
  $: StoreHost & SleepHost,
  key: string,
  jitterMs: number,
  random: () => number = Math.random,
): Promise<boolean> {
  await $.clock.sleep(Math.floor(random() * jitterMs))
  const held = await $.store.get('radioFavoritePlay')
  if (isRecord(held) && held['key'] === key) return false
  const token = `${random().toString(36).slice(2)}-${Date.now().toString(36)}`
  await $.store.set('radioFavoritePlay', { key, token })
  await $.clock.sleep(CLAIM_TIMING.settleMs)
  const standing = await $.store.get('radioFavoritePlay')
  return isRecord(standing) && standing['key'] === key && standing['token'] === token
}
