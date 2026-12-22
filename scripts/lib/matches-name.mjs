/** Whether a file or folder name matches one of the patterns: an exact name, or a prefix ending in `*`. */
export function matchesName(name, patterns) {
  return patterns.some((pattern) => (pattern.endsWith('*') ? name.startsWith(pattern.slice(0, -1)) : name === pattern))
}
