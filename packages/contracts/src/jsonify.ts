
/**
 * What a type becomes once it has gone through JSON:
 * Date → string, recursively in arrays and objects. Everything else is unchanged.
 */
export type Jsonify<T> = 
    T extends Date ? string : 
    T extends ReadonlyArray<infer U> ? Jsonify<U>[] : 
    T extends object ? { [K in keyof T]: Jsonify<T[K]> } : 
    T;
