# TjenaMors Radio for Claude Code

The radio mod of the `tjenamors` plugin. It adds `/tjenamors:radio`, which opens
[TjenaMors Radio](https://tjenamors.se/), a non-commercial Swedish satirical web radio playing punk, ska and metal
around the clock, in your default browser. Works on macOS, Linux, Windows and WSL. The site plays the stream, so
the mod adds no player and no audio code. If you turn them on, it can also show the song on air in the status line
and open the radio when a favorite song starts.

## Install

The mod comes with the `tjenamors` plugin from [tjenamors/claude-plugin](https://github.com/tjenamors/claude-plugin).
At the prompt of a Claude Code terminal session:

```
/plugin marketplace add tjenamors/claude-plugin
/plugin install tjenamors@tjenamors
```

From a shell:

```
claude plugin marketplace add tjenamors/claude-plugin
claude plugin install tjenamors@tjenamors
```

In the desktop app, where `/plugin` does not run: click + next to the prompt box, then Plugins, Add marketplace
with `tjenamors/claude-plugin`, then Add plugin.

## Use

```
/tjenamors:radio
```

Opens https://tjenamors.se/ in your default browser and says so. It only opens a browser where you would see it;
otherwise the reply says why and gives the link to open yourself: a session shown only on a phone (or nowhere, as
in `claude -p`), a session over SSH, a Linux without a graphical display, or no working URL opener.

## Settings

Everything is off until you turn it on.

| Setting                            | Default | What it does                                                                   |
| ---------------------------------- | ------- | ------------------------------------------------------------------------------ |
| `radioAutostart`                   | off     | Opens the radio once per interactive session, with the same checks as above.   |
| `radioNowPlaying`                  | off     | Shows the song on air in the status line: `♪ TjenaMors Radio: Artist – Title`. |
| `radioFavorite1`                   | empty   | A favorite song: when it starts, the radio opens. One is recommended.          |
| `radioFavorite2`, `radioFavorite3` | empty   | Up to two more favorites, if you must. Three is the most.                      |

Change them in `/config`, or under `pluginConfigs` in `~/.claude/settings.json`. Turning autostart on mid-session
takes effect from the next session. How now playing and favorites behave:
[docs/now-playing-and-favorites.md](docs/now-playing-and-favorites.md).

## Privacy

No tracking, no analytics. Only with `radioNowPlaying` on or a favorite written does the mod make a request: a plain
`GET` of the station's public now-playing API. Details in [docs/privacy.md](docs/privacy.md) and
[SECURITY.md](SECURITY.md).

## More

- [How it opens the browser](docs/opening-the-browser.md)
- [Development](docs/development.md): `npm ci && npm test`, Node 26 or newer. Made for Claude: changes come only
  from Claude Code ([AGENTS.md](https://github.com/tjenamors/claude-mod-radio/blob/main/AGENTS.md)).
- [Changelog](CHANGELOG.md)

## Licence

Copyright (C) 2026 TjenaMors. GNU AGPL-3.0, see [LICENSE](LICENSE). The station's name and icon belong to TjenaMors.
