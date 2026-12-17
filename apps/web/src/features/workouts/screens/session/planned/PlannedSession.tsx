import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';
import PlannedHeader from './PlannedHeader';
import StartDock from './StartDock';

type PlannedSessionProps = {
    readonly session: Jsonify<SessionDetail>;
    /** When the session was last fetched: the screen's "now". */
    readonly now: number;
};

/** The session being prepared: title, date, exercises and their targets, Start. */
export default function PlannedSession({ session, now }: PlannedSessionProps) {
    return (
        <div className="flex flex-1 flex-col gap-6">
            <PlannedHeader session={session} now={now} />
            <StartDock sessionId={session.id} />
        </div>
    );
}
