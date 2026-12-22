# Now playing and favorites

Both are off until you turn on `radioNowPlaying` or write a favorite; then, in interactive sessions only (never
`claude -p`), the mod asks the station what is on air: once a song, just after it ends, at most every 15 seconds and
at least every 2 minutes, backing off up to 5 minutes when the station cannot be reached.

Write a favorite as the song's title or as `Artist - Title`; case, spacing and the kind of dash do not matter. It
must be the whole name: `Motörhead` alone matches no song, `Ace of Spades` or `Motörhead - Ace of Spades` does.
When a favorite starts, the radio opens with the same checks as `/tjenamors:radio` and a note says why. It opens:

- only for a song that started at most 30 seconds ago, so starting a session mid-song does nothing,
- once per play, in one session: with several sessions open, one of them opens it,
- not when the mod already opened the radio in this session (a second tab would play the stream twice): the note
  then only says your favorite is on. Such a session usually claims the play first, when sessions notice the song
  within a second or two of each other; sessions poll on their own schedules, so one that notices it seconds
  earlier can still open a second tab. A radio you opened by hand, or in a session that has since closed, is not
  known to the mod.

The status line and the notes are drawn by Claude Code; a pane with more (next up, artwork) may come later.
