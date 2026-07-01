/* tslint:disable */
/* eslint-disable */

/**
 * A source file opened for byte-exact editing. `path` picks the language
 * sectioner (by extension); it is NEVER read from disk here — the JS host owns fs.
 */
export class FliteBuffer {
    free(): void;
    [Symbol.dispose](): void;
    append(text: string): any;
    /**
     * Replace a section's bytes with `new_text`. Returns `{ status, warnings }`.
     */
    edit(id: string, new_text: string): any;
    /**
     * Sections whose text contains `query` (case-insensitive).
     */
    find(query: string): any;
    insert_after(id: string, text: string): any;
    insert_before(id: string, text: string): any;
    constructor(path: string, source: string);
    /**
     * Sections: `[{ id, heading, start_line, end_line, depth, balanced }]`.
     */
    outline(): any;
    /**
     * Verbatim text of the line range `[start_line, end_line)` (0-based).
     */
    read_slice(start_line: number, end_line: number): string;
    /**
     * Replace the first verbatim occurrence of `anchor`.
     */
    replace(anchor: string, replacement: string): any;
    /**
     * The verbatim text of one section.
     */
    zoom(id: string): string;
    /**
     * The current (possibly edited) buffer content, verbatim — the host writes
     * this back to disk. Byte-exact: untouched bytes are never re-serialized.
     */
    readonly source: string;
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_flitebuffer_free: (a: number, b: number) => void;
    readonly flitebuffer_append: (a: number, b: number, c: number, d: number) => void;
    readonly flitebuffer_edit: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly flitebuffer_find: (a: number, b: number, c: number, d: number) => void;
    readonly flitebuffer_insert_after: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly flitebuffer_insert_before: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly flitebuffer_new: (a: number, b: number, c: number, d: number) => number;
    readonly flitebuffer_outline: (a: number, b: number) => void;
    readonly flitebuffer_read_slice: (a: number, b: number, c: number, d: number) => void;
    readonly flitebuffer_replace: (a: number, b: number, c: number, d: number, e: number, f: number) => void;
    readonly flitebuffer_source: (a: number, b: number) => void;
    readonly flitebuffer_zoom: (a: number, b: number, c: number, d: number) => void;
    readonly __wbindgen_export: (a: number, b: number) => number;
    readonly __wbindgen_export2: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_add_to_stack_pointer: (a: number) => number;
    readonly __wbindgen_export3: (a: number, b: number, c: number) => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
