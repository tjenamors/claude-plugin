# Mods

The plugin `tjenamors` is one plugin made of mods. Each mod is a repository of its own, included here as a git
submodule under `plugins/tjenamors/mods/<name>/`:

| Mod     | Repository                                                                   | Command           |
| ------- | ---------------------------------------------------------------------------- | ----------------- |
| `radio` | [tjenamors/claude-mod-radio](https://github.com/tjenamors/claude-mod-radio)   | `/tjenamors:radio` |

## How the plugin finds a mod's parts

`plugins/tjenamors/.claude-plugin/plugin.json` names each mod's parts by path:

- `commands`: each mod's `commands/` folder.
- `hooks`: each mod's `hooks/hooks.json`. Its `modules` paths are relative to that file's own folder, so the mod's
  hooks work unchanged from inside the submodule.
- `types`: `./types/index.d.ts`, generated (see below). Validation reads the state types only from that file in
  the plugin folder, so it cannot point into a mod.
- `network.hosts`: every host any mod talks to.

## Generated files

`node scripts/sync-mods.mjs` writes, from the mods:

- `userConfig` in `plugins/tjenamors/.claude-plugin/plugin.json`: every mod's settings, from the mod's own
  `.claude-plugin/plugin.json`. Two mods may not declare the same key.
- `plugins/tjenamors/types/index.d.ts`: the mod's `types/index.d.ts`. Only one mod may declare state types for now.

CI runs it with `--check` and fails when a generated file is out of date.

## Keys

Every key a mod keeps starts with the mod's name: settings (`radioAutostart`), session state and the store. The
plugin is one namespace, so the prefix keeps mods apart. `sync-mods.mjs` warns about settings without it;
`--require-prefix` makes that an error.

## Adding a mod

1. `git submodule add https://github.com/tjenamors/<repo>.git plugins/tjenamors/mods/<name>` (HTTPS, not SSH).
2. Add its `commands/` and `hooks/hooks.json` to `commands` and `hooks` in the plugin manifest, and its hosts to
   `network.hosts`.
3. `node scripts/sync-mods.mjs`, then the checks in [development](development.md).
4. Add a row to the table above and to the README's settings.
