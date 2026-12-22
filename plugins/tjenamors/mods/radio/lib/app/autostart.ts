import type { RadioOptions } from '../config/radio-options.types'
import { claimAutostart } from '../host/claim-autostart'
import type { StateHost } from '../host/state-host.types'
import type { ToastHost } from '../host/toast-host.types'
import { formatReply } from '../reply/format-reply'
import type { SessionShape } from '../session/session-shape.types'
import { shouldAutostart } from '../session/should-autostart'
import { openAndRemember } from './open-and-remember'
import type { RadioHost } from './radio-host.types'

/**
 * Opens the radio at most once per session, and only when the person turned autostart on. The first
 * start claims the session either way, so switching the setting on mid-session (which reloads the mod
 * and runs `session.start` again) opens nothing until the next session. Never rejects: it runs
 * unawaited, and a convenience that failed has nothing to tell beyond its toast.
 */
export async function autostart(
  $: RadioHost & StateHost & ToastHost,
  options: RadioOptions,
  session: SessionShape,
): Promise<void> {
  try {
    const isFirstStart = await claimAutostart($)
    if (!isFirstStart || !shouldAutostart(options, session)) return
    $.ui.toast(formatReply(await openAndRemember($)))
  } catch {
    // Nothing to do: /tjenamors:radio still works, and says why when it cannot.
  }
}
