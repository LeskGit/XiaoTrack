import type { Exercise, UserExercise } from '../generated/prisma/client';

/**
 * One user's preferences on one exercise, as stored in the database.
 * defaultRestSeconds null = no preference (the app default applies).
 */
export type ExercisePreferences = Pick<UserExercise, 'state' | 'defaultRestSeconds'>;

/**
 * An exercise as the API sends it, seen by one user.
 * Internal columns (slug, ownerId) stay on the server; two values are computed for this user.
 */
export type ExerciseView = Omit<Exercise, 'slug' | 'ownerId'> & {
  isOwn: boolean;
  state: ExercisePreferences['state'];
  defaultRestSeconds: number
};

