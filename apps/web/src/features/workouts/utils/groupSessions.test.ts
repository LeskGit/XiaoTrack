import { describe, expect, it } from 'vitest';
import { SessionStatus, type Jsonify, type SessionSummary } from '@xiaotrack/contracts';
import { groupSessions } from './groupSessions';

// Helper: a planned session with no date, overridden per test
const session = (id: string, overrides: Partial<Jsonify<SessionSummary>> = {}): Jsonify<SessionSummary> => ({
    id,
    title: id,
    status: SessionStatus.Planned,
    scheduledDate: null,
    startedAt: null,
    endedAt: null,
    feeling: null,
    notes: null,
    createdAt: '2026-11-01T10:00:00.000Z',
    updatedAt: '2026-11-01T10:00:00.000Z',
    exerciseCount: 0,
    ...overrides,
});
const ids = (list: readonly { id: string }[]) => list.map((item) => item.id);

describe('groupSessions', () => {
    it('empty list → empty sections', () => {
        expect(groupSessions([])).toEqual({ live: null, upNext: [], done: [] });
    });

    it('splits by status and leaves skipped sessions out', () => {
        const grouped = groupSessions([
            session('planned'),
            session('live', { status: SessionStatus.InProgress }),
            session('done', { status: SessionStatus.Done, endedAt: '2026-11-02T10:00:00.000Z' }),
            session('skipped', { status: SessionStatus.Skipped }),
        ]);
        expect(grouped.live?.id).toBe('live');
        expect(ids(grouped.upNext)).toEqual(['planned']);
        expect(ids(grouped.done)).toEqual(['done']);
    });

    it('up next: soonest day first, no date last, same day by creation', () => {
        const grouped = groupSessions([
            session('no-date'),
            session('dec-3', { scheduledDate: '2026-12-03T00:00:00.000Z' }),
            session('dec-1-late', { scheduledDate: '2026-12-01T00:00:00.000Z', createdAt: '2026-11-20T10:00:00.000Z' }),
            session('dec-1-early', { scheduledDate: '2026-12-01T00:00:00.000Z', createdAt: '2026-11-10T10:00:00.000Z' }),
        ]);
        expect(ids(grouped.upNext)).toEqual(['dec-1-early', 'dec-1-late', 'dec-3', 'no-date']);
    });

    it('done: latest finished first', () => {
        const grouped = groupSessions([
            session('older', { status: SessionStatus.Done, endedAt: '2026-11-02T10:00:00.000Z' }),
            session('newer', { status: SessionStatus.Done, endedAt: '2026-11-05T10:00:00.000Z' }),
        ]);
        expect(ids(grouped.done)).toEqual(['newer', 'older']);
    });

    it('does not reorder the array it receives', () => {
        const input = [
            session('b', { scheduledDate: '2026-12-02T00:00:00.000Z' }),
            session('a', { scheduledDate: '2026-12-01T00:00:00.000Z' }),
        ];
        groupSessions(input);
        expect(ids(input)).toEqual(['b', 'a']);
    });
});
