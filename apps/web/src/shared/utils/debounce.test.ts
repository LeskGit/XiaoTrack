import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createDebouncer } from './debounce';

describe('createDebouncer', () => {
    // Fake timers: time only moves when the test says so
    beforeEach(() => vi.useFakeTimers());
    afterEach(() => vi.useRealTimers());

    it('sends only the last value of a burst, once the pause is over', () => {
        const send = vi.fn();
        const debouncer = createDebouncer(send, 500);

        debouncer.schedule(105);
        vi.advanceTimersByTime(300);
        debouncer.schedule(120);
        vi.advanceTimersByTime(300);
        debouncer.schedule(135);

        vi.advanceTimersByTime(499);
        expect(send).not.toHaveBeenCalled();
        vi.advanceTimersByTime(1);
        expect(send).toHaveBeenCalledTimes(1);
        expect(send).toHaveBeenCalledWith(135);
    });

    it('flush sends the waiting value at once, and only once', () => {
        const send = vi.fn();
        const debouncer = createDebouncer(send, 500);

        debouncer.schedule(90);
        debouncer.flush();
        expect(send).toHaveBeenCalledWith(90);

        vi.advanceTimersByTime(500); // the timer was cleared: nothing more goes out
        expect(send).toHaveBeenCalledTimes(1);
    });

    it('flush with nothing waiting sends nothing', () => {
        const send = vi.fn();
        createDebouncer(send, 500).flush();
        expect(send).not.toHaveBeenCalled();
    });

    it('cancel drops the waiting value', () => {
        const send = vi.fn();
        const debouncer = createDebouncer(send, 500);

        debouncer.schedule(90);
        debouncer.cancel();
        vi.advanceTimersByTime(500);
        expect(send).not.toHaveBeenCalled();
    });

    it('0 and null are values like any other', () => {
        const send = vi.fn();
        const debouncer = createDebouncer<number | null>(send, 500);

        debouncer.schedule(0);
        debouncer.flush();
        debouncer.schedule(null);
        debouncer.flush();
        expect(send).toHaveBeenNthCalledWith(1, 0);
        expect(send).toHaveBeenNthCalledWith(2, null);
    });
});