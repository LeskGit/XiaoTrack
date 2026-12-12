import { Link } from 'react-router';
import type { Jsonify, SessionSummary } from '@xiaotrack/contracts';
import { sessionDayKey } from '../../utils/sessionTime';
import { sessionPath } from '../../workouts.paths';
import SessionDate from './SessionDate';
import './session-list.css';

type PlannedRowProps = {
    readonly session: Jsonify<SessionSummary>;
};

/** A row of "Up next": date, title, how many exercises are planned. */
export default function PlannedRow({ session }: PlannedRowProps) {
    const count = session.exerciseCount;

    return (
        <Link to={sessionPath(session.id)} className="session-row">
            <SessionDate dayKey={sessionDayKey(session)} />
            <span className="min-w-0 flex-1 truncate text-title font-semibold text-ink">{session.title}</span>
            <span className="shrink-0 text-label text-ink-muted tabular-nums">
                {count} {count === 1 ? 'exercise' : 'exercises'}
            </span>
        </Link>
    );
}
