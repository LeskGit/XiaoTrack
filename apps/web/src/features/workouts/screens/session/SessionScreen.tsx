import { useParams } from "react-router";
import { useSession } from "../../queries/sessions.queries";
import SessionSkeleton from "./SessionSkeleton";
import { ErrorKind, getErrorMessage, toErrorKind } from "@/shared/errors";
import { NotFound } from "@/components/not-found";
import { workoutsPath } from "../../workouts.paths";
import { LoadError } from "@/components/load-error";
import { SessionStatus, type Jsonify, type SessionDetail } from "@xiaotrack/contracts";
import SkippedSession from "./SkippedSession";
import DoneSession from "./done/DoneSession";
import { assertNever } from "@/shared/utils";
import LiveSession from "./live/LiveSession";
import PlannedSession from "./planned/PlannedSession";

export default function SessionScreen() {
    
    const { id = '' } = useParams<'id'>();
    const { data: session, isPending, error, refetch, isFetching, dataUpdatedAt } = useSession(id);

    if (isPending) { return <SessionSkeleton /> };

    // Before the data: a session deleted elsewhere may still be cached, and must not stay editable
    if (toErrorKind(error) === ErrorKind.NotFound) {
        return (
            <NotFound
                title="Session not found"
                message={getErrorMessage(error, 'sessionFetch')}
                backTo={workoutsPath}
                backLabel="Back to sessions"
            />
        );
    };

    const retry = () => void refetch();

    if (!session) {
        return <LoadError message={getErrorMessage(error, 'sessionFetch')} onRetry={retry} isRetrying={isFetching} />
    };

    return (
        <div className="flex flex-1 flex-col gap-6">
            {error && (
                <LoadError variant="banner" message={getErrorMessage(error, 'sessionFetch')} onRetry={retry} isRetrying={isFetching} />
            )}
            {renderView(session, dataUpdatedAt)}
        </div>
    );
}

// Drive the screen according to the session status. `now` is the last fetch time, so rendering stays pure
function renderView(session: Jsonify<SessionDetail>, now: number) {
    switch (session.status) {
        case SessionStatus.Planned:
            return <PlannedSession session={session} now={now} />;
        case SessionStatus.InProgress:
            return <LiveSession session={session} />;
        case SessionStatus.Done:
            return <DoneSession session={session} />;
        case SessionStatus.Skipped:
            return <SkippedSession session={session} />;
        default:
            return assertNever(session.status);
    }
}