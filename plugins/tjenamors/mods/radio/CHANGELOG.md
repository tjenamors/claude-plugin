# Changelog

All notable changes to this mod. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the version follows [Semantic Versioning](https://semver.org/); it lives in `.claude-plugin/plugin.json`.

## [Unreleased]

### Added

- `nowPlaying` setting: the song on air in the status line, from the station's public now-playing API (off by
  default; the mod's only network request, made only when this or a favorite is set).
- `favorite1` to `favorite3` settings: the radio opens when a favorite song starts, once per play and in one
  session; a session that already opened the radio only notes it. One favorite is recommended.
- An SBOM (SPDX JSON) of the lockfile for every change on `main` and on every release.
- Node's types follow Node 26.
- Daily Dependabot updates for GitHub Actions and npm after a cooldown, patches grouped apart from minor and major
  updates, and Pullfrog reviews of pull requests.

### Changed

- The plugin is now named `tjenamors` and its command is `/tjenamors:radio`. Install it with
  `/plugin install tjenamors --marketplace tjenamors/claude-mod-radio`; remove `tjenamors-radio` if you installed
  it, and set its settings again (they were kept under the old name).

### Fixed

- The command never worked; `/tjenamors:radio` does.
- CI runs on Node 26, whose test runner has `--test-coverage-include-all`.
- CI type-checks everything with `tsc`, against the pinned Claude Code CLI's API types.

## [0.1.0] - 2026-12-05

### Added

- `/radio` opens https://tjenamors.se/ in the default browser and replies with the link either way: macOS
  (`open`), Windows (`rundll32 url.dll,FileProtocolHandler`), Linux and the BSDs (`xdg-open`, detached) and WSL
  (`wslview`, `xdg-open` or `explorer.exe`, detached).
- It opens nothing where the person would not see it (a phone-only session, SSH, a Linux without a display) and
  says why.
- `autostart` setting (off by default): opens the radio once per interactive session, never again on a reload.
