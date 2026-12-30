# Verify the port and rehearse recovery

Choose cases from the product's existing behaviour. Record what each case proves, the result on each build and any remaining difference. One browser test may cover several legacy cases. Passing counts alone cannot establish equivalence.

## Local data and files

- Use generated or sanitised fixtures and a disposable browser profile. Keep a copy in the original format. Note the storage engine, database version, schema, keys, stable IDs, linked files and ownership of writes.
- For an in-place upgrade, serve the old build on one loopback origin, create records, close its tabs and switch the served build at that exact scheme, host and port. Reuse the same browser profile. Verify the original records and history before editing. Test switching back with a copy of the data. A database version increase can prevent the old build from opening it.
- For a host or port change, test an explicit export/import or transfer path. List what stays behind, such as folder membership, permissions and version history.
- Check a pending edit followed by navigation, a failing write, a concurrent update and recovery to a separate copy. A failed import must leave the active record usable. Avoid clearing the only copy of browser data.
- For portable formats, compare decoded contents in both directions. Check identifiers, relationships, order, dimensions, text, binary assets and unsupported fields. Distinguish archive timestamps from content changes. Verify produced files in an independent reader where available. Describe picker stubs and native checks separately.

## Build and interaction

Compare a fresh locked install and production build with an incremental rebuild after changing an imported module. Exercise a lazy feature and check console errors and missing requests. In development edit a page, shared module and stylesheet in a live tab, repair a syntax error and verify the final revision over HTTP and in the tab.

Test representative input devices, narrow widths, keyboard focus and visual modes. Use real input for drag and selection checks. If reporting performance, alternate matched builds with identical data, browser and viewport. Measure empty and populated startup separately from first-use latency and cumulative JavaScript. Label decoded bytes, transfer bytes and synthetic event processing distinctly. Record when a faster launch delays the next action.

## Recovery handoff

Keep a known working source revision, original lockfile, runnable output, backup location and import instructions. Rehearse the restore on disposable copies before recommending a switch. When old code cannot read new data, document the verified restore or conversion procedure. Rolling back a source tree alone cannot undo a database migration.
