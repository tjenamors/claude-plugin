# Privacy

No tracking, no analytics, no data sent anywhere by the mod. It reads six environment variables (`OS`,
`WSL_DISTRO_NAME`, `SSH_CONNECTION`, `SSH_TTY`, `DISPLAY`, `WAYLAND_DISPLAY`) only to decide whether you would see a
browser (Windows or WSL, SSH, a Linux display), and keeps two flags for the length of the session (whether autostart
already ran, whether it opened the radio).

With `radioNowPlaying` on or a favorite written, and only then, it makes one kind of request: a plain `GET` of the
station's public now-playing API, https://radio.tjenamors.se/api/nowplaying/1, through Claude Code. It sends no
cookies, no identifiers and nothing about you, your favorites or your session; like any request, the server sees
your IP address. To agree with other sessions on who opens the radio for a favorite, it keeps one entry in its
own store file in your Claude Code configuration: the last favorite play claimed (a song id and time, and a random
token). Opening the site is the same as typing its address: see the site's own privacy notes at
https://tjenamors.se/om/.

[SECURITY.md](../SECURITY.md) lists everything the mod may touch.
