/**
 * Makes a switch exhaustive: once every case is handled, the value left is `never`.
 * A forgotten case doesn't compile; a value unknown at runtime throws.
 */
export function assertNever(value: never): never {
    throw new Error(`Unexpected value: ${String(value)}`);
}