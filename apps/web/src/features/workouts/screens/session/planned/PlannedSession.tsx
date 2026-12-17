import type { Jsonify, SessionDetail } from '@xiaotrack/contracts';
import PlannedHeader from './PlannedHeader';
import StartDock from './StartDock';
import PlannedExerciseList from './PlannedExerciseList';
import { useState } from 'react';

type PlannedSessionProps = {
    readonly session: Jsonify<SessionDetail>;
    /** When the session was last fetched: the screen's "now". */
    readonly now: number;
};

/** The session being prepared: title, date, exercises and their targets, Start. */
export default function PlannedSession({ session, now }: PlannedSessionProps) {
    // The exercise whose detail is shown; null = all closed
    const [openId, setOpenId] = useState<string | null>(null);
    // Clicking the open card closes it, clicking another one switches to it
    const toggle = (id: string) => setOpenId((current) => (current === id ? null : id));

    return (
        <div className="flex flex-1 flex-col gap-6">
            <PlannedHeader session={session} now={now} />
            <PlannedExerciseList exercises={session.sessionExercises} openId={openId} onToggle={toggle} />
            <StartDock sessionId={session.id} />
        </div>
    );
}
