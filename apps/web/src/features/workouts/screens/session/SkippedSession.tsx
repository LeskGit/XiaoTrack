import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';
import { sessionStatusLabels } from '../../workouts.labels';

type SkippedSessionProps = {
    readonly session: Jsonify<SessionDetail>;
};

/** A session that was never done. Nothing to change: the server refuses every write on it. */
export default function SkippedSession({ session }: SkippedSessionProps) {
    return (
        <div className="flex flex-col gap-1">
            <h2 className="text-heading font-semibold text-ink">{session.title}</h2>
            <p className="text-label text-ink-muted">{sessionStatusLabels[session.status]}</p>
        </div>
    );
}
