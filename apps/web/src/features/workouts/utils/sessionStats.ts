// What the plan of a session adds up to, shown under its title.
import { MeasureType, type Jsonify, type SessionExerciseView, type SessionSetView } from '@xiaotrack/contracts';

function plural(count: number, word: string): string {
    return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** "4 exercises · 13 sets": the size of the plan. Only the set lists are read, so a test can pass bare objects. */
export function planSummary(exercises: readonly Pick<Jsonify<SessionExerciseView>, 'sessionSets'>[]): string {
    const sets = exercises.reduce((total, exercise) => total + exercise.sessionSets.length, 0);
    return `${plural(exercises.length, 'exercise')} · ${plural(sets, 'set')}`;
}

type SetTarget = Pick<Jsonify<SessionSetView>, 'measureType' | 'targetReps' | 'targetRepsMax' | 'targetWeight' | 'targetDuration'>;

/** One set's target, as short as a pill: "6–8", "8", "60 s", or "—" when nothing is planned yet. */
export function setTargetPill(set: SetTarget): string {
    if (set.measureType === MeasureType.DurationDistance) {
        return set.targetDuration === null ? '—' : `${set.targetDuration} s`;
    }
    if (set.targetReps === null) return '—';
    return set.targetRepsMax === null ? String(set.targetReps) : `${set.targetReps}–${set.targetRepsMax}`;
}

/** "4 sets · 80 kg · rest 120 s": an exercise of the plan in one line. The weight is the first set's. */
export function exerciseSummary(exercise: Pick<Jsonify<SessionExerciseView>, 'restSeconds'> & { sessionSets: readonly SetTarget[] }): string {
    const parts = [plural(exercise.sessionSets.length, 'set')];
    const weight = exercise.sessionSets[0]?.targetWeight ?? null;
    if (weight !== null) parts.push(weight === 0 ? 'bodyweight' : `${weight} kg`);
    parts.push(`rest ${exercise.restSeconds} s`);
    return parts.join(' · ');
}
