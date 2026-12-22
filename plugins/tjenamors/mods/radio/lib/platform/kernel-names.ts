import type { Platform } from './platform.types'

/** `uname -s` answers that name one platform exactly. */
export const EXACT_KERNELS: ReadonlyMap<string, Platform> = new Map([['Darwin', 'mac']])

/** How `uname -s` starts on Windows: Git Bash (MINGW), MSYS2, Cygwin, and Windows' own name. */
export const WINDOWS_KERNEL_PREFIXES: readonly string[] = ['MINGW', 'MSYS', 'CYGWIN', 'Windows_NT']
