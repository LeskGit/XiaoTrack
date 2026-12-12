import { describe, expect, it } from 'vitest';
import { SessionStatus } from '@xiaotrack/contracts';
import { buildWeek } from './buildWeek';

// Local dates, so the tests pass in any time zone. 12 December 2026 is a Saturday.
const at = (month: number, day: number, hour = 15) => new Date(2026, month - 1, day, hour).getTime();
const SATURDAY_DEC_12 = at(12, 12);

const planned = (day: string) => ({ status: SessionStatus.Planned, scheduledDate: `${day}T00:00:00.000Z`, startedAt: null });
const startedOn = (status: SessionStatus, month: number, day: number) => ({
    status,
    scheduledDate: null,
    startedAt: new Date(2026, month - 1, day, 10).toISOString(),
});
const keys = (now: number) => buildWeek(now, []).map((day) => day.key);
const markOf = (week: ReturnType<typeof buildWeek>, key: string) => week.find((day) => day.key === key)?.mark;

describe('buildWeek: the days', () => {
    it('Monday to Sunday of the current week', () => {
        expect(keys(SATURDAY_DEC_12)).toEqual([
            '2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-12', '2026-12-13',
        ]);
    });

    it('on a Sunday → the week that ends that day, not the next one', () => {
        // getDay() is 0 on Sunday: the trap this test guards
        expect(keys(at(12, 13))[0]).toBe('2026-12-07');
    });

    it('on a Monday → starts that day', () => {
        expect(keys(at(12, 7))[0]).toBe('2026-12-07');
    });

    it('across a month change', () => {
        const week = keys(at(12, 1)); // a Tuesday
        expect(week[0]).toBe('2026-11-30');
        expect(week[6]).toBe('2026-12-06');
    });

    it('just after midnight → still the local day', () => {
        expect(buildWeek(at(12, 12, 0), []).find((day) => day.isToday)?.key).toBe('2026-12-12');
    });

    it('only today is flagged', () => {
        const flagged = buildWeek(SATURDAY_DEC_12, []).filter((day) => day.isToday);
        expect(flagged.map((day) => day.key)).toEqual(['2026-12-12']);
    });
});

describe('buildWeek: the dots', () => {
    it('no session → no mark', () => {
        expect(buildWeek(SATURDAY_DEC_12, []).every((day) => day.mark === null)).toBe(true);
    });

    it('a planned day and a done day', () => {
        const week = buildWeek(SATURDAY_DEC_12, [planned('2026-12-08'), startedOn(SessionStatus.Done, 12, 9)]);
        expect(markOf(week, '2026-12-08')).toBe(SessionStatus.Planned);
        expect(markOf(week, '2026-12-09')).toBe(SessionStatus.Done);
    });

    it('same day: in progress beats done beats planned', () => {
        const week = buildWeek(SATURDAY_DEC_12, [
            planned('2026-12-10'),
            startedOn(SessionStatus.Done, 12, 10),
            startedOn(SessionStatus.InProgress, 12, 10),
            planned('2026-12-11'),
            startedOn(SessionStatus.Done, 12, 11),
        ]);
        expect(markOf(week, '2026-12-10')).toBe(SessionStatus.InProgress);
        expect(markOf(week, '2026-12-11')).toBe(SessionStatus.Done);
    });

    it('skipped, undated and other weeks are left out', () => {
        const week = buildWeek(SATURDAY_DEC_12, [
            { status: SessionStatus.Skipped, scheduledDate: '2026-12-08T00:00:00.000Z', startedAt: null },
            { status: SessionStatus.Planned, scheduledDate: null, startedAt: null },
            planned('2026-12-14'),
        ]);
        expect(week.every((day) => day.mark === null)).toBe(true);
    });
});
