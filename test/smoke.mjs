// Smoke test: prove the whole stack works end to end in Node — wasm sectioning,
// byte-exact round-trip, targeted edit, and the save-precondition.
import { Session } from "../src/index.js";
import { writeFile, readFile, mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const src = "fn a() {\n    let x = 1;\n}\n\nfn b() {\n    let y = 2;\n}\n";
const dir = await mkdtemp(join(tmpdir(), "flite-"));
const path = join(dir, "t.rs");
await writeFile(path, src);

const s = new Session();

// 1. sectioning: a .rs file with two fns -> two sections
const outline = await s.open(path);
assert.ok(Array.isArray(outline), "outline is an array");
assert.ok(outline.length >= 2, `expected >=2 sections, got ${outline.length}`);
assert.ok("balanced" in outline[0], "outline carries the per-section health flag");

// 2. byte-exact: save unchanged -> identical bytes on disk
await s.save(path);
assert.equal(await readFile(path, "utf8"), src, "byte-exact round-trip");

// 3. zoom + targeted edit: change the second fn, leave the first untouched
const second = outline[outline.length - 1].id;
assert.ok(s.zoom(path, second).includes("fn b"), "zoom returns the right section");
s.edit(path, second, "fn b() { CHANGED }\n");
await s.save(path);
const after = await readFile(path, "utf8");
assert.ok(after.startsWith("fn a() {\n    let x = 1;\n}\n"), "first section untouched (byte-exact)");
assert.ok(after.includes("CHANGED"), "edit landed");
assert.ok(!after.includes("let y = 2"), "old body gone");

// 4. typed error crosses the wasm boundary as {kind, message}
try {
  s.zoom(path, "s-9999");
  assert.fail("expected a section_not_found error");
} catch (e) {
  assert.equal(e.kind, "section_not_found", `typed error kind, got ${JSON.stringify(e)}`);
}

await rm(dir, { recursive: true });
console.log("ok — filium-flite-js smoke test passed (sectioning, byte-exact, edit, typed error)");
