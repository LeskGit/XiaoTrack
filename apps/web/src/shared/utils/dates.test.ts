import { describe, expect, it } from 'vitest';
import { addDays, formatDayLabel, formatDuration, formatRelativeDay, fromDayKey, minutesBetween, toDayKey } from './dates';

describe('toDayKey', () => {
    it('pads month and day', () => {
        expect(toDayKey(new Date(2026, 0, 5))).toBe('2026-01-05'); // local constructor: month 0 = January
    });

    it('just after midnight → the local day, not the UTC one', () => {
        // East of UTC (France), 00:30 local time is still the previous day in UTC
        expect(toDayKey(new Date(2026, 11, 12, 0, 30))).toBe('2026-12-12');
    });
});

describe('addDays', () => {
    it('local midnight of the day after', () => {
        expect(addDays(new Date(2026, 11, 13, 23, 30), 1)).toEqual(new Date(2026, 11, 14));
    });

    it('crosses months and years, both ways', () => {
        expect(toDayKey(addDays(new Date(2026, 11, 31), 1))).toBe('2027-01-01');
        expect(toDayKey(addDays(new Date(2026, 11, 1), -1))).toBe('2026-11-30');
    });

    it('across the spring daylight saving change → the next calendar day', () => {
        // 29 March 2026 lasts 23 hours in Europe: + 24 h would not be the right day everywhere
        expect(toDayKey(addDays(new Date(2026, 2, 29), 1))).toBe('2026-03-30');
    });
});

describe('fromDayKey', () => {
    it('local midnight of that day', () => {
        expect(fromDayKey('2026-12-01')).toEqual(new Date(2026, 11, 1));
    });

    it('round trip with toDayKey', () => {
        expect(toDayKey(fromDayKey('2027-01-31'))).toBe('2027-01-31');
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

describe('formatRelativeDay', () => {
    // Sunday 29 November 2026, mid-afternoon local time
    const now = new Date(2026, 10, 29, 15, 0).getTime();

    it('today, tomorrow and yesterday get a word', () => {
        expect(formatRelativeDay('2026-11-29', now)).toBe('Today · Sun 29 Nov');
        expect(formatRelativeDay('2026-11-30', now)).toBe('Tomorrow · Mon 30 Nov');
        expect(formatRelativeDay('2026-11-28', now)).toBe('Yesterday · Sat 28 Nov');
    });

    it('any other day: the date alone', () => {
        expect(formatRelativeDay('2026-12-03', now)).toBe('Thu 3 Dec');
    });

    it('tomorrow across a month end, late in the evening', () => {
        const lastDay = new Date(2026, 10, 30, 23, 30).getTime();
        expect(formatRelativeDay('2026-12-01', lastDay)).toBe('Tomorrow · Tue 1 Dec');
    });
});
