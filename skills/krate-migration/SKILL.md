---
name: krate-migration
description: "Plan or perform a staged migration of an existing web app to Krate JS. Use for Vue/Vite, React/Vite or Next.js ports, migration CLI decisions, compatibility checks and rollback. For framework internals or a new app, use the project's own development workflow."
---

# Migrate an existing application to Krate

Identify the requested outcome first. A migration assessment should leave the source intact. For an implementation, preserve a runnable reference while working in the requested destination. Confirm whether the goal is a full Krate port, React compatibility or a smaller step using the user's instructions and project files.

## Choose the path

Inspect the application package inside the workspace, its scripts, lockfile, entry points and actual route tree. Check the installed CLI path, version and `krate migrate --help`. Use the project's local binary when available. Avoid fetching a different CLI just to inspect capabilities.

- **Vue with Vite** — If help advertises Vue inventory, run `krate migrate . --offline --json` at the app root. Look for `framework: "vue-vite"`, `mode: "inventory"` and `canApply: false`. Treat the result as a starting point for a manual port. Read [Vue and Vite conversion](references/vue-vite.md) before implementing.
- **Next.js** — Confirm an actual Next app. Use the installed CLI's dry-run form, usually `krate migrate nextjs .`. Add `--offline` if supported. Review route mappings, unsupported items, conflicts, dependency changes and recovery options before applying. Use write flags only within an authorised implementation. Preserve the exact backup path if one is created. Check the local rollback syntax before relying on it.
- **React with Vite** — Inspect router ownership, providers, client entry, CSS injection and plugin output. Check the installed Krate version's React support before replacing hooks or retaining a React dependency. Port the entry and one real route first.
- **Ambiguous package or unsupported CLI** — Inspect the individual packages and trace what actually starts the app. Next config or a Next dependency can select the Next planner in a mixed project. A package named `next` alone proves nothing.

For a read-only fallback or cross-check, run `node <skill-dir>/scripts/inspect.mjs <app-directory>` using Node 22+. The [helper](scripts/inspect.mjs) reads package metadata and counts regular source files without loading project code. It skips links inside the tree and common generated directories. `review` is a hint. Check nonstandard roots, generated imports and inline styles separately. An unsupported command or zero files under `src` does not rule out a port.

## Deliver working increments

1. Run the source build and its relevant tests when available. Record the workflows, input fixtures, expected outputs, known failures and storage contracts. Preserve licence notices and required distribution artefacts.
2. Pin compatible Krate compiler and runtime packages in the target. Use the target package manager. Verify one route's generated HTML, hydrated action and return navigation in a production build before expanding.
3. Reuse framework-independent data and business logic. Trace transitive imports before sharing modules. Keep browser APIs behind client startup. Give each subscription, persistent write and third-party UI instance one owner.
4. Port one complete user journey at a time. For a stateful app, prove open → edit → save → reopen early. Keep secondary views on the same content model, with separate view state where required. Treat import and export as part of the product contract.
5. Remove temporary bridges when their replacements work. Check direct and transitive dependencies, generated assets and running pages for unwanted runtime remnants. Preserve compatibility dependencies that still serve the requested product.

Use [verification and rollback](references/verification.md) for persisted data, performance comparisons and final handoff. Report the actual versions and build, working paths, explicit differences, failed or skipped checks and the recovery route. Distinguish changes to the application from any changes required in Krate itself.
