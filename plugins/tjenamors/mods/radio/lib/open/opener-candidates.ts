/** URL openers on a freedesktop system. Never a bare `open`: some distributions ship an unrelated one. */
export const LINUX_OPENERS: readonly string[] = ['xdg-open']

/** URL openers inside WSL, first found wins: wslu's `wslview`, a WSL-aware `xdg-open`, then Windows' own explorer. */
export const WSL_OPENERS: readonly string[] = ['wslview', 'xdg-open', 'explorer.exe']
