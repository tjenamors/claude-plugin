/**
 * Turns anything thrown into one line of text for a reply, and never throws itself. Hooks run in an
 * environment of their own, so an error may come from another realm: it is read by its `message`,
 * not by `instanceof Error`, and objects are never stringified (a null-prototype one would throw).
 */
export function errorMessage(error: unknown): string {
  return textOf(error) || 'unknown error'
}

function textOf(error: unknown): string {
  if (typeof error === 'object' && error !== null) {
    const { message } = error as { readonly message?: unknown }
    return typeof message === 'string' ? message : ''
  }
  return ['string', 'number', 'boolean', 'bigint'].includes(typeof error) ? String(error) : ''
}
