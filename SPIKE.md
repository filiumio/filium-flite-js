# flite → WASM spike (2026-06-30)

Goal: can `filium-core/crates/flite` compile to WASM and ship as a self-contained
JS plugin (no daemon, no binary install)?

## Result: one blocker, and it's not flite

Probed by building each piece for `wasm32-unknown-unknown`:

| Piece | WASM build | Notes |
|---|---|---|
| flite's own Rust (plain.rs, structural.rs, session.rs) | did not error | pure `&str` -> `String` edit logic; no fs/tokio/threads |
| `filium-doc` (the file-write dependency) | **builds ✓** | deps are pure Rust (serde, sha2, thiserror). It calls `std::fs` (store/atomic.rs), but `std::fs` *compiles* for wasm — it only no-ops at runtime. We don't call the store path in the plugin (the JS host owns the file), so this is fine. |
| tree-sitter C grammars (rust/ts/python/scheme) | **FAILS** | `clang --target=wasm32-unknown-unknown` on `parser.c`: `fatal error: 'stdlib.h' file not found`. The bare wasm target has no C standard library. |

So the **sole blocker is the four tree-sitter grammars** (C code) needing a WASM
libc/sysroot. `wasi-sdk` is not installed on this machine. flite's own code and
filium-doc are wasm-clean.

## Two paths forward

1. **Install `wasi-sdk` → full flite.** Point cc-rs at wasi-sdk's clang + sysroot
   (`CC_wasm32_unknown_unknown`, `CFLAGS=--sysroot=.../wasi-sysroot`). The C grammars
   then compile. Gives structural (tree-sitter) editing in WASM. One-time SDK install.
2. **Plain-path-first → ships today, no SDK.** Feature-gate tree-sitter out of flite
   (a `structural` feature), build the anchored-replace edit path to wasm now. Loses
   structural editing — which is most of flite's value — so this is a fallback, not the
   goal.

Recommendation: path 1. Structural editing *is* flite; the blocker is a standard
one-time toolchain install, not a flite problem.

## Plugin shape (once it builds)
- `flite-wasm` — a `cdylib` wrapper crate with `#[wasm_bindgen]` exports (parse_outline,
  apply_batch, zoom, read_slice). Lives in filium-core or here.
- `server.ts` — thin JS MCP server: owns fs (read/write the file), the `filium_flite_*`
  tools; calls into the `.wasm` for the actual editing.
- `.claude-plugin/plugin.json` + `.mcp.json`. Bundle the `.wasm`. No daemon, no Docker.
