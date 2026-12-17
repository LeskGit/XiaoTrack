import { useCallback, useEffect, useRef } from 'react';
import { createDebouncer, type Debouncer } from '@/shared/utils';

/**
 * A debouncer that lives as long as the component.
 * `send` may change on every render: the latest one is called.
 * Whatever is still waiting at unmount is sent, not lost.
 */
export function useDebouncedCallback<T>(send: (value: T) => void, delay: number): Debouncer<T> {
    // Always the latest `send`, so the debouncer never calls a stale one
    const latestSend = useRef(send);
    useEffect(() => {
        latestSend.current = send;
    });

    const debouncer = useRef<Debouncer<T> | null>(null);
    useEffect(() => {
        const created = createDebouncer<T>((value) => latestSend.current(value), delay);
        debouncer.current = created;
        return () => {
            created.flush();
            debouncer.current = null;
        };
    }, [delay]);

    const schedule = useCallback((value: T) => debouncer.current?.schedule(value), []);
    const flush = useCallback(() => debouncer.current?.flush(), []);
    const cancel = useCallback(() => debouncer.current?.cancel(), []);
    return { schedule, flush, cancel };
}