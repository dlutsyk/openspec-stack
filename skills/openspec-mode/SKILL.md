---
name: openspec-mode
description: Router for spec-driven work with the OpenSpec CLI (`openspec`). Matches a task to one playbook and names the few skills to read. Use for /openspec-mode or when the session routing says so.
disable-model-invocation: true
---

# OpenSpec mode

Every skill of this plugin sets `disable-model-invocation: true`, so no skill description is in the session context. To use a skill, read `skill://<name>`. Read a file inside it at `skill://<name>/<path>`. A skill that names another skill by its name, such as `openspec-explore`, means `skill://openspec-explore`.

## Rules

- Project instructions win. `AGENTS.md`, `CLAUDE.md`, and the project's docs and rules override any skill. A skill that suggests a command the project forbids loses.
- Load in layers. Read the playbook first. Then read only the skills the current step needs. Open a skill's `references/` file only for the part you use. Never read a whole collection.
- Copy the playbook steps into the todo list. A step you skip stays in the list with a one-line `skip: <reason>`.
- The skills drive the `openspec` CLI. Without it, name the missing access and stop that line of work.
- A project has OpenSpec when `openspec list --json` returns a `root`. Without a root, do not run `openspec init` and do not create `openspec/` files by hand, unless the user asks. A task that never named OpenSpec proceeds without it.
- Every workflow skill is in this plugin. Ignore advice to enable a skill with `openspec config profile` or `openspec update`. Ignore `/opsx:*` commands, and read the matching skill instead.
- Writing a spec or a change is not authorization to implement it, and archiving rewrites the main specs. Ask before `archive`, `bulk-archive`, and `sync` unless the user asked for that step.
- Verify on the real artifact: `openspec validate` output, the passing tests, the archived change. Say what you did not verify.

## Playbooks

Match the task to one playbook and read `playbooks/<name>.md`.

| Task | Playbook |
| --- | --- |
| First run, status, next step, `openspec/config.yaml`, or a question about OpenSpec | `setup-and-help` |
| Think an idea through, or write a change plan: proposal, specs, design, tasks | `plan-a-change` |
| Implement the tasks of a change, or check the code against it | `implement-a-change` |
| Update the main specs, or archive one or several finished changes | `finish-a-change` |

No playbook fits: read `catalog.md` in this folder, pick the one closest skill, and read it.
