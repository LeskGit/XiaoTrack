// The Workouts enums, as they travel in JSON. Values are the exact Prisma enum strings:
// the API keeps using Prisma's enums at runtime, and a type guard there checks both stay identical.

/** Where a session is in its life: PLANNED → IN_PROGRESS → DONE. */
export const SessionStatus = {
    Planned: 'PLANNED',
    InProgress: 'IN_PROGRESS',
    Done: 'DONE',
    /** Not used yet (comes with programs): a planned session that was not done. */
    Skipped: 'SKIPPED',
} as const;
export type SessionStatus = (typeof SessionStatus)[keyof typeof SessionStatus];

/** Status of one exercise inside a session. "In progress" is not stored: it is the first PENDING one. */
export const SessionExerciseStatus = {
    Pending: 'PENDING',
    Done: 'DONE',
    Skipped: 'SKIPPED',
} as const;
export type SessionExerciseStatus = (typeof SessionExerciseStatus)[keyof typeof SessionExerciseStatus];

/** Which values a set records. */
export const MeasureType = {
    RepsWeight: 'REPS_WEIGHT',
    DurationDistance: 'DURATION_DISTANCE',
} as const;
export type MeasureType = (typeof MeasureType)[keyof typeof MeasureType];

/** Used to filter the catalogue. */
export const ExerciseCategory = {
    Resistance: 'RESISTANCE',
    Cardio: 'CARDIO',
} as const;
export type ExerciseCategory = (typeof ExerciseCategory)[keyof typeof ExerciseCategory];

/** One user's state on one exercise: favourite (top of the lists) or archived (hidden from planning). */
export const UserExerciseState = {
    None: 'NONE',
    Favorite: 'FAVORITE',
    Archived: 'ARCHIVED',
} as const;
export type UserExerciseState = (typeof UserExerciseState)[keyof typeof UserExerciseState];
