import { SessionStatus, type Jsonify, type SessionSummary } from '@xiaotrack/contracts';
import { toDayKey, type DayKey } from '@/shared/utils';
import { sessionDayKey } from './sessionTime';

type WeekSession = Pick<Jsonify<SessionSummary>, 'status' | 'scheduledDate' | 'startedAt'>;

export type WeekDay = {
    readonly key: DayKey;
    readonly isToday: boolean;
    /** The status shown by the day's dot; null = no session that day. */
    readonly mark: SessionStatus | null;
};

// When several sessions share a day, the dot shows the strongest: in progress, then done, then planned.
// 0 = never shown (a skipped session is not on the screen).
const MARK_PRIORITY = {
    [SessionStatus.InProgress]: 3,
    [SessionStatus.Done]: 2,
    [SessionStatus.Planned]: 1,
    [SessionStatus.Skipped]: 0,
} as const satisfies Record<SessionStatus, number>;

/** The 7 days, Monday to Sunday, of the week that contains `now`, each with the dot of its sessions. */
export function buildWeek(now: number, sessions: readonly WeekSession[]): WeekDay[] {
    const today = new Date(now);
    const todayKey = toDayKey(today);
    // getDay(): 0 = Sunday … 6 = Saturday. Shifted so that Monday = 0 and Sunday = 6.
    const daysSinceMonday = (today.getDay() + 6) % 7;

    const marks = strongestMarkPerDay(sessions);

    return Array.from({ length: 7 }, (_, index) => {
        // Built from the local date parts: the Date constructor rolls over months and years,
        // and unlike adding 24 h in milliseconds it cannot slip a day on a daylight saving change
        const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() - daysSinceMonday + index);
        const key = toDayKey(date);
        return { key, isToday: key === todayKey, mark: marks.get(key) ?? null };
    });
}

function strongestMarkPerDay(sessions: readonly WeekSession[]): Map<DayKey, SessionStatus> {
    const marks = new Map<DayKey, SessionStatus>();
    for (const session of sessions) {
        const day = sessionDayKey(session);
        if (day === null || MARK_PRIORITY[session.status] === 0) continue;
        const current = marks.get(day);
        if (current === undefined || MARK_PRIORITY[session.status] > MARK_PRIORITY[current]) {
            marks.set(day, session.status);
        }
    }
    return marks;
}
