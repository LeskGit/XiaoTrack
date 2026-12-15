import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';

type DoneSessionProps = {
    readonly session: Jsonify<SessionDetail>;
};

/** The finished session, read-only: the summary and Correct. */
export default function DoneSession({ session }: DoneSessionProps) {
    return <h2 className="text-heading font-semibold text-ink">{session.title}</h2>;
}
