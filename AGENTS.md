# ⚠️ FILIUM FLITE IS INTERNALLY DEPRECATED

> [!CAUTION]
> **Use regular Filium for all internal data editing and tracking.**
> The datom ledger preserves the provenance of each change. Verify the
> document revision on reads and the recorded ledger event after edits.
> Outline and Zoom alone do not establish provenance.
>
> **Do not use Flite** for code edits, file navigation, AST operations or
> MCP experiments, even as a read-only fallback.
>
> The old recommendation to prefer Flite for targeted code edits is obsolete.
> This internal decision does not change public package availability.

Do not invoke `filium_flite_*`, `@filium/flite-js` or `@filium/flite-mcp`.
If the regular editor lacks an operation, report the gap.

- MAKE SURE TO ALWAYS PULL FROM ORIGIN AFTER EVERY PR MERGE!!! OTHERWISE YOU END UP WITH STALE BRANCHES!!
- ALWAYS REBASE BRANCHES ON DEVELOP BEFORE OPENING OR MERGING A PR!!
- NEVER MERGE DEVELOP INTO THE BRANCH, WE WANT A CLEAN HISTORY!!
