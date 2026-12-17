import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';
import SessionTitle from '../SessionTitle';

type DoneSessionProps = {
    readonly session: Jsonify<SessionDetail>;
};

/** The finished session, read-only: the summary and Correct. */
export default function DoneSession({ session }: DoneSessionProps) {
    return <SessionTitle sessionId={session.id} title={session.title} editable={false} />;
}
