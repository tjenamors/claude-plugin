# Development

This repository holds the radio mod of the `tjenamors` plugin. People install the plugin from
[tjenamors/claude-plugin](https://github.com/tjenamors/claude-plugin), which carries this repository as the
submodule `plugins/tjenamors/mods/radio` and generates its settings and types from `.claude-plugin/plugin.json` and
`types/index.d.ts` here. That `plugin.json` is for development only: it lets `claude plugin test .`,
`claude plugin validate` and `claude --plugin-dir .` load the mod on its own. There is no marketplace here.

Every key the mod owns starts with `radio`: settings (`radioAutostart`), session state (`radioAutostartClaimed`,
`radioOpened`) and store entries (`radioFavoritePlay`), so it cannot clash with another mod in the plugin.
`test/unit/config/manifest-keys.spec.ts` checks the settings.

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

## Layout

 `hooks/register.ts` is a thin composition. Every function lives in its own file under `lib/`, takes what
it needs from the engine injected (`$` narrowed to the nouns it calls), and has a spec under `test/unit/`. Files
named `*.types.ts` hold types alone and are left out of coverage; a spec checks that they hold no code.
`test/unit/open/detached-script.spec.ts` runs the real `sh` script with fake openers on `PATH`.
