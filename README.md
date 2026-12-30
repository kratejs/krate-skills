# Krate skills

Portable agent skills for projects using [Krate JS](https://github.com/kratejs/krate).

## Migrate an existing application

[krate-migration](skills/krate-migration/SKILL.md) helps plan and verify a staged port. It covers Vue with Vite, React with Vite and Next.js. It checks the installed CLI before choosing a workflow. A Vue inventory requires a manual port.

Point your agent at the linked skill or copy the complete `skills/krate-migration` folder into its skills directory. Keep the references and script together.

> Use $krate-migration to inspect this application. Keep the current build runnable, identify the first complete user journey to port and explain how to test saved data and rollback. Give me a plan only.

The optional local inventory uses Node 22 or later and no third-party packages. From this repository run

```sh
node skills/krate-migration/scripts/inspect.mjs /path/to/app
node --test tests/inspect.test.mjs
```

The helper reads the application manifest and counts files under `src`. It does not install dependencies, execute the app or convert components. Check custom roots and build plugins separately.
