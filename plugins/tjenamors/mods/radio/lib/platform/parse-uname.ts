import { EXACT_KERNELS, WINDOWS_KERNEL_PREFIXES } from './kernel-names'
import type { Platform } from './platform.types'

/**
 * Maps what `uname -s` printed to a platform. Darwin is macOS, a Windows shell's kernel name is
 * Windows, and every other answer (an empty one too) opens URLs the freedesktop way.
 */
export function parseUname(output: string): Platform {
  const kernel = output.trim()
  if (WINDOWS_KERNEL_PREFIXES.some((prefix) => kernel.startsWith(prefix))) return 'windows'
  return EXACT_KERNELS.get(kernel) ?? 'linux'
}
