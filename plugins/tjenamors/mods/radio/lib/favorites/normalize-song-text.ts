/** Folds a song name for comparison: one Unicode form, lower case, single spaces, every dash written ` - `. */
export function normalizeSongText(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/\s*[-‐‑‒–—―]\s*/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim()
}
