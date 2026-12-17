export type Debouncer<T> = {
    /** Restarts the wait with this value: of a burst, only the last value goes out. */
    readonly schedule: (value: T) => void;
    /** Sends the waiting value now, if there is one. */
    readonly flush: () => void;
    /** Drops the waiting value. */
    readonly cancel: () => void;
};

/** Waits for a pause of `delay` ms before calling `send`, with the last value scheduled. */
export function createDebouncer<T>(send: (value: T) => void, delay: number): Debouncer<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // Boxed, so that null or 0 can be a value waiting to be sent
    let pending: { value: T } | undefined;

    const clear = () => {
        clearTimeout(timer); // does nothing when no timer is running
        timer = undefined;
    };

    const flush = () => {
        clear();
        const waiting = pending;
        pending = undefined;
        if (waiting) send(waiting.value);
    };

    return {
        schedule(value) {
            clear();
            pending = { value };
            timer = setTimeout(flush, delay);
        },
        flush,
        cancel() {
            clear();
            pending = undefined;
        },
    };
}