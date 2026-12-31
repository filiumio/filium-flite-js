# ⚠️ FILIUM FLITE IS INTERNALLY DEPRECATED

> [!CAUTION]
> **Do not use Flite for internal work.** Use the regular Filium editor for
> document navigation, code edits, AST operations and MCP experiments.
> This includes read-only tasks. Do not use Flite as a fallback or extend it
> for new integrations.
>
> The old recommendation to prefer Flite for targeted code edits is obsolete.
> This internal decision does not change public package availability.

Do not invoke `filium_flite_*`, `@filium/flite-js` or `@filium/flite-mcp`.
If the regular editor lacks an operation, report the gap.

- MAKE SURE TO ALWAYS PULL FROM ORIGIN AFTER EVERY PR MERGE!!! OTHERWISE YOU END UP WITH STALE BRANCHES!!
- ALWAYS REBASE BRANCHES ON DEVELOP BEFORE OPENING OR MERGING A PR!!
- NEVER MERGE DEVELOP INTO THE BRANCH, WE WANT A CLEAN HISTORY!!
