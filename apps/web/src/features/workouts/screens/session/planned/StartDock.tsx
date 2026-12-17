import { Link } from 'react-router';
import { SessionStatus } from '@xiaotrack/contracts';
import { Icon } from '@/components/icons';
import { AlertIcon, PlayIcon } from '@/components/icons/library';
import { toast } from '@/components/toast';
import { ErrorKind, getErrorMessage, reportError, toErrorKind } from '@/shared/errors';
import { useSessions, useStartSession } from '../../../queries/sessions.queries';
import { sessionPath } from '../../../workouts.paths';
import './start-dock.css';

type StartDockProps = {
    readonly sessionId: string;
};

/** Start, and the banner shown when another session is already in progress. */
export default function StartDock({ sessionId }: StartDockProps) {
    const startSession = useStartSession();
    const { data: sessions } = useSessions();

    // Derived from the last error, never stored: the next Start clears it
    const isConflict = toErrorKind(startSession.error) === ErrorKind.Conflict;
    // The session in the way, found in the list the app already holds
    const live = isConflict ? sessions?.find((session) => session.status === SessionStatus.InProgress) : undefined;

    const start = () => {
        startSession.mutate(sessionId, {
            onError: (error) => {
                reportError(error, 'sessionStart');
                // A conflict has its own banner; anything else is a plain failure
                if (toErrorKind(error) !== ErrorKind.Conflict) toast.error(getErrorMessage(error, 'sessionStart'));
            },
        });
    };

    return (
        <div className="start-dock">
            {isConflict &&
                (live ? (
                    <Link to={sessionPath(live.id)} role="alert" className="start-dock-conflict">
                        <Icon icon={AlertIcon} size="sm" />
                        <span className="flex-1">
                            <strong>{live.title}</strong> is already in progress
                        </span>
                        <span className="underline">Open</span>
                    </Link>
                ) : (
                    <p role="alert" className="start-dock-conflict">
                        <Icon icon={AlertIcon} size="sm" />
                        <span className="flex-1">{getErrorMessage(startSession.error, 'sessionStart')}</span>
                    </p>
                ))}
            <button type="button" className="btn btn-primary btn-lg" onClick={start} disabled={startSession.isPending}>
                <Icon icon={PlayIcon} size="sm" />
                {startSession.isPending ? 'Starting…' : 'Start session'}
            </button>
        </div>
    );
}
