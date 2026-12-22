# Security

What the mod does on your computer, all of it:

- Reads six environment variables: `OS`, `WSL_DISTRO_NAME`, `SSH_CONNECTION`, `SSH_TTY`, `DISPLAY`,
  `WAYLAND_DISPLAY`. It writes none.
- Runs `uname -s` (not on Windows or WSL) and one URL opener: `open`, `rundll32 url.dll,FileProtocolHandler`, or on
  Linux and WSL a fixed `sh -c` script that starts `xdg-open` (or `wslview` / `explorer.exe` in WSL) detached.
  Every program runs by argument vector, with a 10 second limit. The script's text never changes: the URL and the
  opener names reach it as arguments, so no shell parses the URL.
- Hands the opener only an `https` URL without credentials, written exactly as the URL parser writes it back; the
  URL is fixed to https://tjenamors.se/.
- Keeps two booleans in the session's state (whether autostart already ran, whether it opened the radio) and shows
  a toast after autostart or when a favorite starts.
- Only with `radioNowPlaying` on or a favorite written, and only in interactive sessions: sends a plain `GET`, without
  credentials or a body, to the fixed URL https://radio.tjenamors.se/api/nowplaying/1 through Claude Code's
  `$.http.fetch`, about once a song. The answer is parsed as JSON and only the song's id, artist, title and timing
  are read; it is shown as text and never run, opened or passed to a program.
- With a favorite written: keeps one entry in its own `$.store` file under the Claude Code configuration (the last
  favorite play claimed: song id, start time, random token), so that only one session opens the radio for it.

It reads no files and sends nothing else over the network.

## Reporting a vulnerability

Please report it privately through GitHub's
[security advisories](https://github.com/tjenamors/claude-mod-radio/security/advisories/new) for this repository,
not in a public issue.
