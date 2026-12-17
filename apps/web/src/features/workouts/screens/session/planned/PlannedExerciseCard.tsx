import type { Jsonify, SessionExerciseView } from '@xiaotrack/contracts';
import { Icon } from '@/components/icons';
import { ChevronDownIcon } from '@/components/icons/library';
import { exerciseSummary, setTargetPill } from '../../../utils/sessionStats';
import './planned-exercises.css';

type PlannedExerciseCardProps = {
    readonly exercise: Jsonify<SessionExerciseView>;
    readonly isOpen: boolean;
    readonly onToggle: () => void;
    /** Id of the detail this card opens, for screen readers. */
    readonly detailId: string;
};

/** An exercise of the plan: name, one-line summary, one pill per set. A click opens its detail. */
export default function PlannedExerciseCard({ exercise, isOpen, onToggle, detailId }: PlannedExerciseCardProps) {
    return (
        <section className={`planned-exercise${isOpen ? ' is-open' : ''}`}>
            <button
                type="button"
                className="planned-exercise-head"
                onClick={onToggle}
                aria-expanded={isOpen}
                aria-controls={detailId}
            >
                <span className="planned-exercise-text">
                    <span className="planned-exercise-name">{exercise.exercise.name}</span>
                    <span className="planned-exercise-summary">{exerciseSummary(exercise)}</span>
                    {/* The summary already says it in words: the pills are for the eye only */}
                    <span className="planned-exercise-pills" aria-hidden="true">
                        {exercise.sessionSets.map((set) => (
                            <span key={set.id} className="planned-exercise-pill">
                                {setTargetPill(set)}
                            </span>
                        ))}
                    </span>
                </span>
                {/* Wrapped: Icon's own display utility would beat a display rule set on it from CSS */}
                <span className="planned-exercise-chevron">
                    <Icon icon={ChevronDownIcon} size="sm" iconWeight="bold" />
                </span>
            </button>
        </section>
    );
}
