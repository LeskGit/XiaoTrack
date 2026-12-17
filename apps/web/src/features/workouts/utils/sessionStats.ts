// What the plan of a session adds up to, shown under its title.
import type { Jsonify, SessionExerciseView } from '@xiaotrack/contracts';

function plural(count: number, word: string): string {
    return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** "4 exercises · 13 sets": the size of the plan. Only the set lists are read, so a test can pass bare objects. */
export function planSummary(exercises: readonly Pick<Jsonify<SessionExerciseView>, 'sessionSets'>[]): string {
    const sets = exercises.reduce((total, exercise) => total + exercise.sessionSets.length, 0);
    return `${plural(exercises.length, 'exercise')} · ${plural(sets, 'set')}`;
}
