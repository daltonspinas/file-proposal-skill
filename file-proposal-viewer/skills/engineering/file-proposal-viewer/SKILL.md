---
name: file-proposal-viewer
description: Create file proposal manifests and render interactive HTML review viewers before implementation. Use when a user wants an implementation plan, file-by-file proposal, architecture preview, dependency map, or approval checkpoint before code changes.
---

# File Proposal Viewer

Use this skill before implementing a requested feature or substantial change. Produce a durable JSON manifest that lists the proposed files, purposes, dependencies, and flows, then render it into a self-contained HTML viewer for human review.

The manifest is the source of truth. The generated viewer is review output only.

## Workflow

1. Inspect the repository enough to understand the requested change.
2. Create `proposal.manifest.json` before writing implementation code.
3. List proposed new, modified, or deleted files with repo-relative paths.
4. Explain each file's purpose, rationale, change summary, implementation notes, and risks when relevant.
5. Add dependency edges between proposed files.
6. Add user flows and non-user system flows where relevant.
7. Connect each flow to touched files and dependencies.
8. Validate and render the proposal.
9. Ask the human to review the generated viewer before implementation.

## Commands

Initialize a starter manifest:

```sh
npx -y file-proposal-viewer@latest init
```

Validate a manifest:

```sh
npx -y file-proposal-viewer@latest validate proposal.manifest.json
```

Render a viewer:

```sh
npx -y file-proposal-viewer@latest render proposal.manifest.json --out proposal.viewer.html
```

## Manifest Rules

- Use repo-relative paths.
- Use stable, readable IDs for files, dependencies, and flows.
- Do not claim validation checks implementation correctness.
- Do not write implementation code until the human approves the proposal.

Validation checks manifest structure and ID references. It does not validate path existence, architecture rules, frontend/backend contract compatibility, purpose accuracy, dependency completeness, or implementation code existence.
