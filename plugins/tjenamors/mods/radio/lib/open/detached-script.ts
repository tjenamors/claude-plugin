/**
 * Starts the first URL opener found on PATH, detached, and exits at once. `xdg-open` on a desktop
 * without its own handler runs the browser in the foreground and holds its output pipes for the
 * browser's whole life, so waiting for it would time out and kill the browser. Here it runs in its own
 * session (`setsid` where there is one), with nothing inherited, in the background.
 *
 * The text is fixed: the URL is `$1` and the openers follow it, all passed as arguments, so no shell
 * ever parses the URL. Exits 127, naming the openers, when none is installed.
 */
export const DETACHED_SCRIPT = [
  'url=$1; shift',
  'for opener in "$@"; do',
  '  command -v "$opener" >/dev/null 2>&1 || continue',
  '  if command -v setsid >/dev/null 2>&1; then setsid "$opener" "$url"; else "$opener" "$url"; fi'
    + ' </dev/null >/dev/null 2>&1 &',
  '  exit 0',
  'done',
  'echo "no URL opener found (tried: $*)" >&2',
  'exit 127',
].join('\n')
