import { describe, expect, it } from 'vitest';
import { NO_DATE, defaultSessionTitle, quickDates, toCreatePayload } from './sessionForm';

// Local dates, so the tests pass in any time zone
const at = (month: number, day: number, hour = 15) => new Date(2026, month - 1, day, hour).getTime();

describe('quickDates', () => {
    it('today, tomorrow and no date, in that order', () => {
        expect(quickDates(at(12, 13))).toEqual([
            { label: 'Today', value: '2026-12-13' },
            { label: 'Tomorrow', value: '2026-12-14' },
            { label: 'No date', value: NO_DATE },
        ]);
    });

    it('tomorrow crosses the month and the year', () => {
        expect(quickDates(at(12, 31))[1].value).toBe('2027-01-01');
    });

    it('late in the evening → still the local day', () => {
        expect(quickDates(at(12, 13, 23))[0].value).toBe('2026-12-13');
    });
});

describe('defaultSessionTitle', () => {
    it('with a date → that day', () => {
        expect(defaultSessionTitle('2026-12-20', at(12, 13))).toBe('Workout Dec 20');
    });

    it('without a date → the day of creation', () => {
        expect(defaultSessionTitle(NO_DATE, at(12, 13))).toBe('Workout Dec 13');
    });
});

describe('toCreatePayload', () => {
    it('title trimmed, date kept', () => {
        expect(toCreatePayload('  Push day ', '2026-12-20')).toEqual({ title: 'Push day', scheduledDate: '2026-12-20' });
    });

    it('blank title and no date → empty payload, the server applies its defaults', () => {
        expect(toCreatePayload('   ', NO_DATE)).toEqual({});
    });

    it('no key is sent as undefined', () => {
        // A key holding undefined would still be a key: the payload must not have it at all
        expect(Object.keys(toCreatePayload('', '2026-12-20'))).toEqual(['scheduledDate']);
    });
});
