import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';
import SessionTitle from '../SessionTitle';

type LiveSessionProps = {
    readonly session: Jsonify<SessionDetail>;
};

/** The session being done: actual values, Skip / Done, Finish. */
export default function LiveSession({ session }: LiveSessionProps) {
    return <SessionTitle sessionId={session.id} title={session.title} editable />;
}
