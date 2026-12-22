# Agent instructions

The `tjenamors` umbrella plugin for Claude Code. Each part of TjenaMors is a mod in its own repository, carried here
as a git submodule under `plugins/tjenamors/mods/` (first: `radio`, from `tjenamors/claude-mod-radio`). README.md
says what it does; [docs/mods.md](docs/mods.md) how it is put together; [docs/development.md](docs/development.md)
the tests, generated files and the `release` branch. Read those instead of guessing.

## Made for Claude, changed only by Claude Code

This repository is made for Claude and Claude Code only. The only approved coding agent is Anthropic's Claude Code,
run by the maintainer. No other coding agent (Copilot, Codex, Cursor, Gemini, Aider or the like) may change code,
push commits or open pull requests here. Dependabot proposes updates; Claude Code reviews and merges them.

## Commands

```bash
npm test            # script tests (node --test scripts/test/)
npm run sync        # regenerate the plugin's settings and state types from the mods
npm run sync:check  # fail if generated files are stale or a key lacks its mod's name in front
npm run validate    # claude plugin validate --strict (directory profile), plugin and marketplace
npm run test:engine # claude plugin test of the mods against this manifest
```

Node 26 or newer (`.node-version`) and Claude Code 2.1.328 or newer. Clone with `--recurse-submodules`.

## Rules

- Never edit a mod here. Change it in its own repository, merge there, then move the submodule pointer to that
  `main` commit and run `npm run sync`.
- Every config, `$.state` and `$.store` key of a mod starts with the mod's name (`radioAutostart`).
- Defaults stay off or empty. Raise `version` in `plugins/tjenamors/.claude-plugin/plugin.json` for every release
  and note user-visible changes in CHANGELOG.md under `[Unreleased]`.
- The `release` branch is published by CI from `main` (`scripts/build-release.mjs`, `scripts/publish-release.mjs`).
  Never push to it, to `main`, or force-push. No tags: the maintainer tags releases.
- Scripts are thin runners over one-function modules in `scripts/lib/` with dependencies injected; write the failing
  test in `scripts/test/` first. No hardcoded values: defaults live in flags with `--help` and `--dry-run`.
- Every change goes through a pull request: signed commits (the ruleset refuses unsigned ones), Conventional
  Commits, squash merge, branch deleted. Merge only when every `check` is green; never a red, pending or missing one.
- No personal details in any file, commit, PR or comment, no AI attribution lines, no tracking.
- README.md and this file stay under 80 lines; longer text goes in `docs/`, linked from README.md.
