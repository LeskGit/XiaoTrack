import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';

type LiveSessionProps = {
    readonly session: Jsonify<SessionDetail>;
};

/** The session being done: actual values, Skip / Done, Finish. */
export default function LiveSession({ session }: LiveSessionProps) {
    return <h2 className="text-heading font-semibold text-ink">{session.title}</h2>;
}
