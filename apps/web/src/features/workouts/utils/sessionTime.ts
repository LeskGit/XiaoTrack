import type { Jsonify, SessionSummary } from '@xiaotrack/contracts';
import { toDayKey, type DayKey } from '@/shared/utils';

type DatedSession = Pick<Jsonify<SessionSummary>, 'scheduledDate' | 'startedAt'>;

/** The day a session belongs to: the day it started, else its planned day, else none. */
export function sessionDayKey(session: DatedSession): DayKey | null {
    // Once started, the day it really happened is what counts
    if (session.startedAt) return toDayKey(new Date(session.startedAt));
    // A day stored at midnight UTC: its first 10 characters are the day, whatever the user's time zone
    if (session.scheduledDate) return session.scheduledDate.slice(0, 10);
    return null;
}
