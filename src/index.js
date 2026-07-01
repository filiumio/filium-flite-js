// filium-flite-js — the standalone byte-exact source editor.
//
// The wasm crate (flite-wasm) is the pure editor: sectioning + byte-exact splices,
// no fs. This module is the thin host that the wasm deliberately lacks — it adds
// file I/O and a path-keyed Session, so the API matches the daemon (open/zoom/edit/
// save by path). Works in Node and Deno (both support the `node:` specifiers).

import { readFile, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import initWasm, { FliteBuffer } from "../wasm/flite_wasm.js";

let ready;
let wasmSource = null; // optional override (path | URL | bytes) set via initFlite()

/**
 * Point the loader at a specific wasm before first use — a path, URL, or the raw
 * bytes. Needed when this package is BUNDLED (esbuild etc.), where the co-located
 * `../wasm/` no longer sits next to the running file. Not needed for a plain npm
 * install, where the default resolves correctly.
 */
export function initFlite(source) {
  wasmSource = source;
}

/** Initialise the wasm once (idempotent). */
async function ensureWasm() {
  if (!ready) {
    let bytes;
    if (wasmSource == null) {
      bytes = await readFile(new URL("../wasm/flite_wasm_bg.wasm", import.meta.url));
    } else if (typeof wasmSource === "string" || wasmSource instanceof URL) {
      bytes = await readFile(wasmSource);
    } else {
      bytes = wasmSource; // already bytes
    }
    ready = initWasm({ module_or_path: bytes });
  }
  return ready;
}

const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");

/**
 * One open file: the wasm Buffer + its disk baseline hash (for the save-precondition).
 * Editing is synchronous and in-memory; only the Session touches disk.
 */
export class Doc {
  constructor(path, source) {
    this.path = path;
    this.buf = new FliteBuffer(path, source);
    this.baseline = sha256(source);
  }
  get source() {
    return this.buf.source;
  }
  outline() {
    return this.buf.outline();
  }
  zoom(id) {
    return this.buf.zoom(id);
  }
  find(query) {
    return this.buf.find(query);
  }
  readSlice(startLine, endLine) {
    return this.buf.read_slice(startLine, endLine);
  }
  edit(id, text) {
    return this.buf.edit(id, text);
  }
  replace(anchor, replacement) {
    return this.buf.replace(anchor, replacement);
  }
  insertBefore(id, text) {
    return this.buf.insert_before(id, text);
  }
  insertAfter(id, text) {
    return this.buf.insert_after(id, text);
  }
  append(text) {
    return this.buf.append(text);
  }
}

/** Path-keyed session: fs read/write + the byte-exact save-precondition. */
export class Session {
  #docs = new Map();

  /** Read the file into a buffer; returns its outline. */
  async open(path) {
    await ensureWasm();
    const source = await readFile(path, "utf8");
    const doc = new Doc(path, source);
    this.#docs.set(path, doc);
    return doc.outline();
  }

  #get(path) {
    const d = this.#docs.get(path);
    if (!d) throw { kind: "not_open", message: `file not open: ${path}` };
    return d;
  }

  outline(path) { return this.#get(path).outline(); }
  zoom(path, id) { return this.#get(path).zoom(id); }
  find(path, query) { return this.#get(path).find(query); }
  readSlice(path, a, b) { return this.#get(path).readSlice(a, b); }
  edit(path, id, text) { return this.#get(path).edit(id, text); }
  replace(path, anchor, rep) { return this.#get(path).replace(anchor, rep); }
  insertBefore(path, id, text) { return this.#get(path).insertBefore(id, text); }
  insertAfter(path, id, text) { return this.#get(path).insertAfter(id, text); }
  append(path, text) { return this.#get(path).append(text); }

  /** Write the buffer verbatim. Refuses if the file changed on disk since open. */
  async save(path) {
    const doc = this.#get(path);
    try {
      const disk = await readFile(path, "utf8");
      if (sha256(disk) !== doc.baseline && disk !== doc.source) {
        throw { kind: "conflict", message: `${path} changed on disk since open` };
      }
    } catch (e) {
      if (e && e.kind === "conflict") throw e; // a missing file is fine (new file)
    }
    await writeFile(path, doc.source);
    doc.baseline = sha256(doc.source);
    return { status: "saved", path };
  }

  close(path) {
    this.#docs.delete(path);
  }
  list() {
    return [...this.#docs.keys()];
  }
}

/** Fs-less: edit a source string directly (browser / in-memory). Returns a Doc. */
export async function openSource(path, source) {
  await ensureWasm();
  return new Doc(path, source);
}
