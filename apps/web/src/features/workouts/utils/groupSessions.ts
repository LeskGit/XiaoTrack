import { SessionStatus, type Jsonify, type SessionSummary } from '@xiaotrack/contracts';
import { sessionDayKey } from './sessionTime';

type Session = Jsonify<SessionSummary>;

export type GroupedSessions = {
    readonly live: Session | null;
    readonly upNext: Session[];
    readonly done: Session[];
};

/** Splits the list into the screen's sections, each in display order. Skipped sessions are not shown. */
export function groupSessions(sessions: readonly Session[]): GroupedSessions {
    return {
        // At most one: the database refuses a second session in progress
        live: sessions.find((session) => session.status === SessionStatus.InProgress) ?? null,
        // filter() returns a new array, so sort() never touches the query cache's array
        upNext: sessions.filter((session) => session.status === SessionStatus.Planned).sort(bySoonestDay),
        done: sessions.filter((session) => session.status === SessionStatus.Done).sort(byLatestEnd),
    };
}

// Soonest day first, sessions without a day last; same day: created first comes first
function bySoonestDay(a: Session, b: Session): number {
    const dayA = sessionDayKey(a);
    const dayB = sessionDayKey(b);
    if (dayA !== dayB) {
        if (dayA === null) return 1;
        if (dayB === null) return -1;
        return dayA < dayB ? -1 : 1;
    }
    return a.createdAt.localeCompare(b.createdAt);
}

// Latest finished first
function byLatestEnd(a: Session, b: Session): number {
    return (b.endedAt ?? '').localeCompare(a.endedAt ?? '');
}
