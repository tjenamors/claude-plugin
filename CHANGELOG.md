# Changelog

All notable changes to the plugin. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and
the version follows [Semantic Versioning](https://semver.org/); it lives in
`plugins/tjenamors/.claude-plugin/plugin.json`.

## [Unreleased]

### Added

- The plugin `tjenamors`, made of mods as git submodules. First mod: the radio
  ([tjenamors/claude-mod-radio](https://github.com/tjenamors/claude-mod-radio)), with `/tjenamors:radio`.
- `scripts/sync-mods.mjs`: generates the plugin's settings and state types from the mods; CI checks them and fails
  on a setting without its mod's name in front.
- The `release` branch: a flat copy of `main` without submodules, published by CI after every push to `main`
  (`scripts/build-release.mjs`, `scripts/publish-release.mjs`). Install from `tjenamors/claude-plugin@release`.

### Changed

- The radio mod is 0.2.0 (AGPL-3.0-only): its settings are now `radioAutostart`, `radioNowPlaying` and
  `radioFavorite1`-`3`. Set autostart again under its new name.

### Fixed

- Publishing `release` tries the commit again when GitHub does not see the tree it just made (HTTP 422).
