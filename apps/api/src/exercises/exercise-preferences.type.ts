import type { UserExercise } from '../generated/prisma/client';

/**
 * One user's preferences on one exercise, as stored in the database.
 * defaultRestSeconds null = no preference (the app default applies).
 * What the API sends for an exercise is ExerciseView, in @xiaotrack/contracts.
 */
export type ExercisePreferences = Pick<UserExercise, 'state' | 'defaultRestSeconds'>;
