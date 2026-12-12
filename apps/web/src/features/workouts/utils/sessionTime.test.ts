import { describe, expect, it } from 'vitest';
import { sessionDayKey } from './sessionTime';

describe('sessionDayKey', () => {
    it('not started → its planned day, whatever the time zone', () => {
        expect(sessionDayKey({ scheduledDate: '2026-11-30T00:00:00.000Z', startedAt: null })).toBe('2026-11-30');
    });

    it('started → the local day it started', () => {
        // 00:30 local time: in UTC this can still be the day before
        const startedAt = new Date(2026, 11, 1, 0, 30).toISOString();
        expect(sessionDayKey({ scheduledDate: null, startedAt })).toBe('2026-12-01');
    });

    it('the start wins over the planned day', () => {
        const startedAt = new Date(2026, 11, 2, 10, 0).toISOString();
        expect(sessionDayKey({ scheduledDate: '2026-11-30T00:00:00.000Z', startedAt })).toBe('2026-12-02');
    });

    it('neither → null', () => {
        expect(sessionDayKey({ scheduledDate: null, startedAt: null })).toBeNull();
    });
});
