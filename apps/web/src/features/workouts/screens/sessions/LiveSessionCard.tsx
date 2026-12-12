import { Link } from 'react-router';
import type { Jsonify, SessionSummary } from '@xiaotrack/contracts';
import { formatDuration, minutesBetween } from '@/shared/utils';
import { sessionPath } from '../../workouts.paths';
import './session-list.css';
import './live-session-card.css';

type LiveSessionCardProps = {
    readonly session: Jsonify<SessionSummary>;
    /** The reference time in ms, e.g. when the list was fetched: keeps rendering pure. */
    readonly now: number;
};

/** The session in progress, above the lists: how long it has run, its title, a way back in. */
export default function LiveSessionCard({ session, now }: LiveSessionCardProps) {
    // A session in progress always has startedAt; the fallback only satisfies the type
    const minutes = session.startedAt ? minutesBetween(session.startedAt, now) : 0;

    return (
        <Link to={sessionPath(session.id)} className="session-card session-live">
            <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="session-live-badge">Live · {formatDuration(minutes)}</span>
                <span className="truncate text-heading font-semibold text-ink">{session.title}</span>
            </span>
            <span className="session-live-resume">Resume</span>
        </Link>
    );
}
