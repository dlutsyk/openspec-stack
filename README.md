# openspec-stack

An omp and Claude Code plugin that gives the agent the [OpenSpec](https://github.com/Fission-AI/OpenSpec) workflow skills without loading them into the session context.

## How it works

- Every skill sets `disable-model-invocation: true`. omp lists no skill description in the system prompt. The 13 upstream descriptions would otherwise cost about 3,400 characters in every session (measured on the vendored copy).
- The extension in `omp/index.mjs` adds one short instruction (`omp/routing.md`, 872 characters) to the main agent. It says: for OpenSpec work, read `skill://openspec-mode`.
- `skills/openspec-mode` is the router. It holds the rules and a table of 4 playbooks in `playbooks/`: `setup-and-help`, `plan-a-change`, `implement-a-change`, and `finish-a-change`. Each playbook is a short list of steps that names the skills to read, in order.
- The agent reads a skill by URL (`skill://<name>`, `skill://<name>/references/<file>.md`) only when a step needs it.
- `skills/openspec-mode/catalog.md` lists every skill with a one-line summary. It is the fallback when no playbook fits.
- In Claude Code, the hook in `hooks/hooks.json` does the same job as the omp extension. At session start it prints the skills directory and `claude/routing.md`. Claude Code has no `skill://` URLs, so the routing text maps `skill://<name>` to `<skills dir>/<name>/SKILL.md` for the Read tool.

## Contents

- 13 skills from the `skills/` folder of [Fission-AI/OpenSpec](https://github.com/Fission-AI/OpenSpec), pinned in `.upstream-sha`. It is the same set that `npx skills add Fission-AI/OpenSpec` installs.
- The skills drive the `openspec` CLI. Install the CLI separately. This plugin does not run `openspec init` for you.
- The skills follow the upstream `main` branch. A skill can use a CLI feature that the newest npm release does not have yet. Upstream skills fall back for an older CLI.
- Do not install the upstream skills next to this plugin (`npx skills add`, or `openspec init` with skills for your agent). The skill names collide, and the upstream copies load every description into the context.

## Install in omp

```
omp plugin marketplace add dlutsyk/openspec-stack
omp plugin install openspec-stack@openspec-stack
```

Start a new session. To run a local clone instead, use `omp plugin link /path/to/openspec-stack`. Remove one of the two before you add the other, because both have the package name `openspec-stack`.

## Install in Claude Code

```
/plugin marketplace add dlutsyk/openspec-stack
/plugin install openspec-stack@openspec-stack
```

Or from the shell:

```
claude plugin marketplace add dlutsyk/openspec-stack
claude plugin install openspec-stack@openspec-stack
```

Start a new session. You can start the router with `/openspec-stack:openspec-mode`.

## Update from upstream

The workflow `.github/workflows/sync-upstream.yml` runs every day at 06:00 UTC and on demand. It clones Fission-AI/OpenSpec, runs the sync script and the check, and opens a pull request when the copied skills change. The pull request lists the changed files and the diff stat. Merge it to move `.upstream-sha` forward. The workflow does nothing when no skill changed.

To sync by hand:

```
git clone --depth 1 https://github.com/Fission-AI/OpenSpec /tmp/openspec-up
node scripts/sync-upstream.mjs /tmp/openspec-up
node scripts/check.mjs
```

The sync script replaces every vendored skill, so do not edit them by hand. Put your own guidance in `skills/openspec-mode`. A new skill upstream appears in `catalog.md` at once. Add it to a playbook if a step needs it.

## Check

```
node scripts/check.mjs
```

It checks the frontmatter of every skill, that every `skill://` reference in `skills/openspec-mode` and the routing files resolves, that the playbook table matches the files, and that the catalog lists every skill.

## License

MIT. See `LICENSE`, `LICENSE-openspec`, and `NOTICE.md`.
