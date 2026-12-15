import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';

type PlannedSessionProps = {
    readonly session: Jsonify<SessionDetail>;
};

/** The session being prepared: title, date, exercises and their targets, Start. */
export default function PlannedSession({ session }: PlannedSessionProps) {
    return <h2 className="text-heading font-semibold text-ink">{session.title}</h2>;
}
