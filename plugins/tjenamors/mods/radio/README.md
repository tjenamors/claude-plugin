# TjenaMors Radio for Claude Code

Adds `/tjenamors:radio` to Claude Code. It opens [TjenaMors Radio](https://tjenamors.se/), a non-commercial Swedish
satirical web radio playing punk, ska and metal around the clock, in your default browser. Works on macOS, Linux,
Windows and WSL. The site plays the stream, so the mod adds no player and no audio code. If you turn them on, it
can also show the song on air in the status line and open the radio when a favorite song starts.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install tjenamors --marketplace tjenamors/claude-mod-radio
```

Answer `y` to add the marketplace, then pick a scope (user scope loads it in every session).

From a shell:

```
claude plugin install tjenamors --marketplace tjenamors/claude-mod-radio
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace
with `tjenamors/claude-mod-radio`, then Add plugin.

## Use

```
/tjenamors:radio
```

Opens https://tjenamors.se/ in your default browser and says so. It only opens a browser where you would see it;
otherwise the reply says why and gives the link to open yourself:

- the session is shown only on a phone (or nowhere, as in `claude -p`),
- the session runs over SSH (`SSH_CONNECTION` or `SSH_TTY` is set),
- Linux has no graphical display (neither `DISPLAY` nor `WAYLAND_DISPLAY`),
- no URL opener is installed, or it failed.

## Settings

| Setting       | Default | What it does                                                                                      |
| ------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `autostart`   | off     | Opens the radio once per interactive session, with the same checks as `/tjenamors:radio`.         |
| `nowPlaying`  | off     | Shows the song on air in the status line: `♪ TjenaMors Radio: Artist – Title`.                    |
| `favorite1`   | empty   | A favorite song: when it starts, the radio opens. One favorite is recommended.                    |
| `favorite2`, `favorite3` | empty | Up to two more favorites, if you must. Three is the most.                              |

Change them in `/config`, or under `pluginConfigs` in `~/.claude/settings.json`. Turning autostart on mid-session
takes effect from the next session: the mod reloads on a settings change, and a reload never opens the radio again.

### Now playing and favorites

Both are off until you turn on `nowPlaying` or write a favorite; then, in interactive sessions only (never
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

## How it opens the browser

Every program runs by argument vector with a 10 second limit; the URL is never parsed by a shell.

| Platform (how it is told)                       | Program                                                    |
| ----------------------------------------------- | ---------------------------------------------------------- |
| Windows (`OS=Windows_NT`, Git Bash included)    | `rundll32 url.dll,FileProtocolHandler <url>`               |
| WSL (`WSL_DISTRO_NAME`)                         | first of `wslview`, `xdg-open`, `explorer.exe`, detached   |
| macOS (`uname -s` is `Darwin`)                  | `open <url>`                                               |
| Linux and the BSDs (any other `uname -s`)       | `xdg-open`, detached                                       |

"Detached" means a fixed `sh -c` script starts the opener in its own session (`setsid` where available) with its
input and output on `/dev/null`, and returns at once. `xdg-open` on many desktops runs the browser in the
foreground for as long as it is open; waiting for it would hit the time limit and kill the browser. The URL and
the opener names reach the script as arguments (`$1`, `$@`), never as script text.

## Privacy

No tracking, no analytics, no data sent anywhere by the mod. It reads six environment variables (`OS`,
`WSL_DISTRO_NAME`, `SSH_CONNECTION`, `SSH_TTY`, `DISPLAY`, `WAYLAND_DISPLAY`) only to decide the above, and keeps two
flags for the length of the session (whether autostart already ran, whether it opened the radio).

With `nowPlaying` on or a favorite written, and only then, it makes one kind of request: a plain `GET` of the
station's public now-playing API, https://radio.tjenamors.se/api/nowplaying/1, through Claude Code. It sends no
cookies, no identifiers and nothing about you, your favorites or your session; like any request, the server sees
your IP address. To agree with other sessions on who opens the radio for a favorite, it keeps one entry in its
own store file in your Claude Code configuration: the last favorite play claimed (a song id and time, and a random
token). Opening the site is the same as typing its address: see the site's own privacy notes at
https://tjenamors.se/om/.

## Development

Node 26 or newer and Claude Code. `npm ci` installs the two dev tools (TypeScript and Node's types).

```
npm test             # all of the below
npm run test:unit    # node --test with a 100% line, branch and function coverage gate
npm run test:engine  # claude plugin test: the hooks under the real engine
npm run typecheck    # tsc on the mod and the tests (needs Claude Code's API types, see --help)
npm run typecheck:node     # the part of typecheck that needs only Node's types
npm run typecheck:ci       # lays the installed CLI's API types, then typecheck (CI runs it)
npm run validate     # claude plugin validate --strict --profile directory
```

`npm run --silent sbom` prints the SBOM (SPDX JSON) of the checked-out `package-lock.json`; the `SBOM` workflow keeps it as an artifact for every change on `main` and attaches it to every release.
Dependabot updates daily after a cooldown (patches grouped apart from minor and major updates), and
[Pullfrog](https://pullfrog.com/) reviews pull requests. Every commit must carry a verified signature.

`npm run typecheck` reads Claude Code's API types from `.claude-plugin/types/`. `node scripts/engine-types.mjs`
lays them from the installed CLI, logged out and without a model call; loading a working copy for one session with
`claude --plugin-dir .` lays them too.

Layout: `hooks/register.ts` is a thin composition. Every function lives in its own file under `lib/`, takes what
it needs from the engine injected (`$` narrowed to the nouns it calls), and has a spec under `test/unit/`. Files
named `*.types.ts` hold types alone and are left out of coverage; a spec checks that they hold no code.
`test/unit/open/detached-script.spec.ts` runs the real `sh` script with fake openers on `PATH`.

## Licence

MIT, see [LICENSE](LICENSE). The station's name and icon belong to TjenaMors.
