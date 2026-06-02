# File Proposal Instructions

Before implementing a requested feature, create a file proposal manifest. Do not write implementation code yet.

The manifest must:

- List proposed new, modified, or deleted files.
- Use repo-relative paths.
- Explain each file's purpose, rationale, and change summary.
- Add dependency edges between files.
- Add role-based user flows and non-user system flows where relevant.
- Connect each flow to touched files and dependencies.
- Render the viewer with `npx -y file-proposal-viewer@latest render <manifest.json>` unless the CLI is already installed locally.
- Ask the human to review the generated viewer before implementation.

Use the manifest as the source of truth. The generated HTML viewer is review output only.

Validation currently checks manifest structure and ID references. Do not claim it validates path existence, architecture rules, frontend/backend contract compatibility, purpose accuracy, dependency completeness, or implementation code existence.
