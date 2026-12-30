# Port a Vue and Vite application

Keep the Vue package runnable with its lockfile. Work in a separate target or worktree unless the task calls for in-place changes. A source inventory cannot compile a single-file component.

## Trace one interaction

Pick a route with an action that changes application state. Trace its template, emitted event, store action, effect, persistence and subsequent render. Port the full interaction, then navigate away and back twice. One click should still produce one action.

| Vue or Vite behaviour | Krate implementation decision | Check |
|---|---|---|
| Router and app entry | Move route ownership to pages and shared layout. Recreate redirects, parameters and guards explicitly. | Direct URL, refresh, back and forward keep the expected state. |
| Template directives and slots | Map conditionals, keyed lists, slots, bindings and event modifiers to TSX and explicit events. Check target syntax against the installed template. | Reorder a focused input and confirm identity, focus and value. |
| Pinia and watchers | Keep a single authoritative model. Map reactive reads to signals and derived values. Implement durable changes as commands. Dispose subscriptions with their owner. | A save or undo runs once. Scrolling and selection respect the original history contract. |
| Editor, chart or canvas libraries | Give the library an owned DOM region. Initialise after mount and destroy on teardown. Use a client-only dynamic import if the module accesses browser globals at load time. | Cold build without browser globals, text composition, selection, resize and remount. |
| Scoped styles, Sass and Vite plugins | Inventory style blocks, injected variables, aliases, assets, icon generation, worker URLs and generated modules. Replace each required output explicitly. | Check final CSS, asset responses, overlays and narrow layouts in the served build. |

## Common traps

- A shared file codec can drag a Vue renderer into a seemingly pure module through thumbnail generation. Separate optional rendering from data conversion. Check that a missing preview leaves the contents editable.
- Avoid rebuilding the active editor or every thumbnail on each input. Refresh invalidated regions and preserve the library's selection. Check that cached visuals invalidate on content, size, theme and ownership changes.
- Browser state in module scope can break static rendering even when the only call site is an event handler. Follow imports until the first access to the DOM, storage or device APIs.
- A successful route build can hide unresolved lazy imports. Exercise the actual control in a served production build and inspect the requested chunks.
