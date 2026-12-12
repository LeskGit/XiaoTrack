import { getErrorMessage } from '@/shared/errors';
import { useSessions } from '../../queries/sessions.queries';
import { buildWeek } from '../../utils/buildWeek';
import { groupSessions } from '../../utils/groupSessions';
import DoneRow from './DoneRow';
import LiveSessionCard from './LiveSessionCard';
import PlannedRow from './PlannedRow';
import SessionsSkeleton from './SessionsSkeleton';
import WeekStrip from './WeekStrip';
import './session-list.css';

/** The sessions: loading, error, empty, or the week and the sections. */
export default function SessionsList() {
    // dataUpdatedAt = when the list was last fetched: the "now" of the week and of the live duration,
    // so rendering stays pure (no Date.now()) and both move on together with each refetch
    const { data: sessions, isPending, error, refetch, isFetching, dataUpdatedAt } = useSessions();

    if (isPending) return <SessionsSkeleton />;

    const retryButton = (
        <button type="button" className="btn btn-secondary" disabled={isFetching} onClick={() => void refetch()}>
            Retry
        </button>
    );

    // A failed refetch keeps the last list in `data` and also sets `error`:
    // the error takes the whole screen only when there is nothing to show
    if (!sessions) {
        return (
            <div className="session-card flex flex-col items-start gap-3 p-5">
                <p className="text-body text-danger">{getErrorMessage(error, 'sessionsFetch')}</p>
                {retryButton}
            </div>
        );
    }

    // Otherwise the list stays, with the error above it
    const refreshError = error && (
        <div role="alert" className="flex items-center justify-between gap-3 rounded-md bg-danger-soft px-4 py-2.5">
            <p className="text-label text-danger-strong">{getErrorMessage(error, 'sessionsFetch')}</p>
            {retryButton}
        </div>
    );

    const week = buildWeek(dataUpdatedAt, sessions);
    const { live, upNext, done } = groupSessions(sessions);

    // Checked after grouping: a list of skipped sessions only would show nothing either
    if (!live && upNext.length === 0 && done.length === 0) {
        return (
            <div className="flex flex-col gap-6">
                {refreshError}
                <WeekStrip days={week} />
                <div className="session-card px-5 py-10 text-center">
                    <h2 className="text-heading font-semibold text-ink">No sessions yet</h2>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-6">
            {refreshError}
            <WeekStrip days={week} />

            {live && <LiveSessionCard session={live} now={dataUpdatedAt} />}

            {upNext.length > 0 && (
                <section className="flex flex-col gap-2.5" aria-labelledby="sessions-up-next">
                    <h2 id="sessions-up-next" className="px-2 text-caption font-semibold uppercase tracking-wider text-ink-muted">
                        Up next
                    </h2>
                    <div className="session-card">
                        {upNext.map((session) => <PlannedRow key={session.id} session={session} />)}
                    </div>
                </section>
            )}

            {done.length > 0 && (
                <section className="flex flex-col gap-2.5" aria-labelledby="sessions-done">
                    <h2 id="sessions-done" className="px-2 text-caption font-semibold uppercase tracking-wider text-ink-muted">
                        Done
                    </h2>
                    <div className="session-card">
                        {done.map((session) => <DoneRow key={session.id} session={session} />)}
                    </div>
                </section>
            )}
        </div>
    );
}
