import { Link } from 'react-router';
import type { Jsonify, SessionSummary } from '@xiaotrack/contracts';
import { formatDuration, minutesBetween } from '@/shared/utils';
import { sessionDayKey } from '../../utils/sessionTime';
import { sessionPath } from '../../workouts.paths';
import FeelingGauge from './FeelingGauge';
import SessionDate from './SessionDate';
import './session-list.css';

type DoneRowProps = {
    readonly session: Jsonify<SessionSummary>;
};

/** A row of "Done": date, title, how long it lasted, the feeling given at the end. */
export default function DoneRow({ session }: DoneRowProps) {
    const minutes = session.startedAt && session.endedAt
        ? minutesBetween(session.startedAt, Date.parse(session.endedAt))
        : null;

    return (
        <Link to={sessionPath(session.id)} className="session-row">
            <SessionDate dayKey={sessionDayKey(session)} />
            <span className="min-w-0 flex-1 truncate text-title font-semibold text-ink">{session.title}</span>
            {minutes !== null && (
                <span className="shrink-0 text-label text-ink-muted tabular-nums">{formatDuration(minutes)}</span>
            )}
            <FeelingGauge feeling={session.feeling} />
        </Link>
    );
}
