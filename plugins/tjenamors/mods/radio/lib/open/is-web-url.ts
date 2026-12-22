/**
 * Whether `value` is a plain https URL, safe to hand to an opener as one argument: exactly as the
 * URL parser writes it back (no spaces, no leading dash), and with no credentials in it.
 */
export function isWebUrl(value: string): boolean {
  if (!URL.canParse(value)) return false
  const url = new URL(value)
  return url.protocol === 'https:' && url.username === '' && url.password === '' && url.href === value
}
