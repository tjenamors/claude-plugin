import { SITE_URL } from '../config/site-url'
import { formatReply } from './format-reply'

/** The reply when the mod itself failed before it could say anything: still the link, to open by hand. */
export function fallbackReply(): string {
  return formatReply({ isOpened: false, url: SITE_URL, reason: 'the radio mod failed' })
}
