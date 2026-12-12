import { describe, expect, it } from 'vitest';
import { formatDayLabel, formatDuration, minutesBetween, toDayKey } from './dates';

describe('toDayKey', () => {
    it('pads month and day', () => {
        expect(toDayKey(new Date(2026, 0, 5))).toBe('2026-01-05'); // local constructor: month 0 = January
    });

    it('just after midnight → the local day, not the UTC one', () => {
        // East of UTC (France), 00:30 local time is still the previous day in UTC
        expect(toDayKey(new Date(2026, 11, 12, 0, 30))).toBe('2026-12-12');
    });
});

describe('formatDayLabel', () => {
    it('short English weekday and the day number', () => {
        expect(formatDayLabel('2026-11-30')).toEqual({ weekday: 'Mon', day: '30' });
    });

    it('no leading zero on the day', () => {
        expect(formatDayLabel('2026-12-01')).toEqual({ weekday: 'Tue', day: '1' });
    });
});

describe('minutesBetween', () => {
    it('rounds down to the whole minute', () => {
        expect(minutesBetween('2026-12-12T10:00:00.000Z', Date.parse('2026-12-12T10:38:59.000Z'))).toBe(38);
    });

    it('end before start → 0', () => {
        expect(minutesBetween('2026-12-12T10:00:00.000Z', Date.parse('2026-12-12T09:59:00.000Z'))).toBe(0);
    });
});

describe('formatDuration', () => {
    it.each([
        [0, '0 min'],
        [59, '59 min'],
        [60, '1 h 00'],
        [64, '1 h 04'],
        [125, '2 h 05'],
    ])('%i → %s', (minutes, expected) => {
        expect(formatDuration(minutes)).toBe(expected);
    });
});
