### Finish a change

**Archiving rewrites the main specs. Confirm the change is done first.**

A built change that must update the main specs, be archived, or both.

1. Select the change. Check that every task is done and that `openspec validate` passes. If not, use `playbooks/implement-a-change.md`.
2. To update the main specs and keep the change open, read `skill://openspec-sync-specs`.
3. To finish one change, read `skill://openspec-archive-change`.
4. To finish several changes, read `skill://openspec-bulk-archive-change`. It checks the code for spec conflicts between them.
5. Run `openspec list --json` and confirm that the change is no longer active.

**Reply:** the specs updated, the changes archived, and the conflicts you resolved.
