import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';
import { planSummary } from '../../../utils/sessionStats';
import { sessionDayKey } from '../../../utils/sessionTime';
import SessionTitle from '../SessionTitle';
import SessionDateField from './SessionDateField';

type PlannedHeaderProps = {
    readonly session: Jsonify<SessionDetail>;
    readonly now: number;
};

/** The top of a planned session: its day, its title, then the size of its plan. */
export default function PlannedHeader({ session, now }: PlannedHeaderProps) {
    return (
        <header className="flex flex-col gap-1">
            {/* Not started yet: its day is the planned one */}
            <SessionDateField sessionId={session.id} dayKey={sessionDayKey(session)} now={now} />
            <SessionTitle sessionId={session.id} title={session.title} editable />
            <p className="text-label text-ink-muted">{planSummary(session.sessionExercises)}</p>
        </header>
    );
}
