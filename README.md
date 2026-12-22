# TjenaMors for Claude Code

The `tjenamors` plugin brings [TjenaMors](https://tjenamors.se/), a non-commercial Swedish satirical radio playing
punk, ska and metal, into Claude Code. Each part of TjenaMors is a mod of its own; the first is the radio:
`/tjenamors:radio` opens TjenaMors Radio in your default browser on macOS, Linux, Windows and WSL. Everything
beyond the command is off until you turn it on.

## Install

From a shell:

```
claude plugin marketplace add tjenamors/claude-plugin@release
claude plugin install tjenamors@tjenamors
```

Or at the prompt of a Claude Code session: `/plugin marketplace add tjenamors/claude-plugin@release`, then
`/plugin install tjenamors@tjenamors`, and pick a scope (user scope loads it in every session). The `release`
branch is a flat copy of `main` without submodules, so it installs in Claude Desktop too.

## Use

```
/tjenamors:radio
```

Opens https://tjenamors.se/ in your browser. Where no browser would be seen (over SSH, on a phone, in
`claude -p`), the reply says why and gives the link instead.

## Settings

All off or empty by default. Change them in `/config`.

| Setting                            | What it does                                                        |
| ---------------------------------- | ------------------------------------------------------------------- |
| `radioAutostart`                   | Opens the radio once per interactive session.                       |
| `radioNowPlaying`                  | Shows the song on air in the status line.                           |
| `radioFavorite1`                   | Opens the radio when this song starts. One favorite is recommended. |
| `radioFavorite2`, `radioFavorite3` | Up to two more favorites.                                           |

Every setting starts with its mod's name.

## More

- [Mods](docs/mods.md): how the plugin is put together, and how to add a mod.
- [Development](docs/development.md): tests, validation, the generated files, and who may change the code
  (Claude Code only).
- [Privacy](docs/privacy.md) and [security](SECURITY.md).
- [Changelog](CHANGELOG.md).

## Licence

AGPL-3.0, see [LICENSE](LICENSE). The name TjenaMors and its icon belong to TjenaMors.
