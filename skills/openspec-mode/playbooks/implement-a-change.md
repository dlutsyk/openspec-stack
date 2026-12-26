### Implement a change

**The tasks and specs of the change are the contract. The code follows them.**

A change with a finished plan, and the user wants it built or checked.

1. Select the change. If the user named none and more than one is active, run `openspec list --json` and ask.
2. Read `skill://openspec-apply-change` and implement the tasks in order. Mark each task done only after its check passes.
3. If the code and an artifact disagree, stop. Fix the artifact with `skill://openspec-update-change`, or fix the code, and say which.
4. Read `skill://openspec-verify-change` and check the code against the proposal, the specs, the design, and the tasks.
5. Fix each critical finding. Report each warning you leave.

**Reply:** the tasks done, the verification result, and the findings that remain.
