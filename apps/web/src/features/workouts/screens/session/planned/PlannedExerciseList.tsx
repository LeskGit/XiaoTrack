import { Fragment, type CSSProperties } from 'react';
import type { Jsonify, SessionExerciseView } from '@xiaotrack/contracts';
import PlannedExerciseCard from './PlannedExerciseCard';
import PlannedExerciseDetail from './PlannedExerciseDetail';
import './planned-exercises.css';

type PlannedExerciseListProps = {
    readonly exercises: readonly Jsonify<SessionExerciseView>[];
    /** The exercise whose detail is shown; null = none. */
    readonly openId: string | null;
    readonly onToggle: (id: string) => void;
};

/**
 * The cards, with the open one's detail right after it. The CSS lays that one tree out twice:
 * below the card on a narrow screen, in a second column on a wide one.
 */
export default function PlannedExerciseList({ exercises, openId, onToggle }: PlannedExerciseListProps) {
    return (
        <div className="planned-exercises">
            <div className="planned-exercises-grid" style={{ '--card-count': Math.max(exercises.length, 1) } as CSSProperties}>
                {exercises.map((exercise) => {
                    const isOpen = exercise.id === openId;
                    const detailId = `exercise-detail-${exercise.id}`;
                    return (
                        <Fragment key={exercise.id}>
                            <PlannedExerciseCard
                                exercise={exercise}
                                isOpen={isOpen}
                                onToggle={() => onToggle(exercise.id)}
                                detailId={detailId}
                            />
                            {isOpen && <PlannedExerciseDetail exercise={exercise} id={detailId} />}
                        </Fragment>
                    );
                })}
            </div>
        </div>
    );
}
