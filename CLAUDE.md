# Project Chores Calendar — Claude Instructions

## Project Overview

A consultant chores and time tracking tool. Consultants their time on the projects or assigned chores.

## Git Workflow (project override)

> The global ECC git rules apply, with these project-specific additions:

- **PRs always target `dev`**, NEVER `main`. Always pass `--base dev` to `gh pr create`.
- `main` is production-only; it receives code from `dev` after QA.
- One commit per task (GitHub issue), one PR per feature (multiple task commits).
- Push branch after every completed feature.

## Tooling

- Use **everything-claude-code (ECC)** agents for all orchestration and planning.
- Use **`gh` CLI** (Bash) for all GitHub operations (issues, PRs, labels).
- Do **NOT** use `mcp__flower__*` or `mcp__flower-orchestrator__*` tools.

## GitHub Issue Labels

- `type:epic` — large body of work
- `type:feature` — mid-level feature (part of an epic)
- `type:task` — single implementable unit (part of a feature)
- `status:backlog` → `status:ready-for-dev` → `status:in-progress` → `status:in-review` → `status:done`
