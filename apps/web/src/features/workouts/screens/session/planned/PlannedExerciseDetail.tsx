import type { Jsonify, SessionExerciseView } from '@xiaotrack/contracts';
import { measureTypeLabels } from '../../../workouts.labels';
import RestField from './RestField';
import './planned-exercises.css';

type PlannedExerciseDetailProps = {
    readonly exercise: Jsonify<SessionExerciseView>;
    readonly id: string;
};

/** What can be prepared on one exercise: rest, cue, set targets. */
export default function PlannedExerciseDetail({ exercise, id }: PlannedExerciseDetailProps) {
    return (
        <section id={id} className="planned-exercise-detail" aria-label={exercise.exercise.name}>
            {/* Only shown side by side with the list: in the accordion, the card above already names it */}
            <header className="planned-exercise-detail-head">
                <h2 className="text-heading font-semibold text-ink">{exercise.exercise.name}</h2>
                <p className="text-label text-ink-muted">{measureTypeLabels[exercise.exercise.measureType]}</p>
            </header>
            <div className="planned-exercise-fields">
                <RestField sessionExerciseId={exercise.id} restSeconds={exercise.restSeconds} />
            </div>
        </section>
    );
}
