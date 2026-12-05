import type { ExerciseCategory, MeasureType, UserExerciseState } from './enums';

// ─── Responses ──────────────────────────────────────────────────────────────

/**
 * An exercise as one user sees it: provided by the app or created by this user, with their preferences.
 * The internal columns (slug, ownerId) never leave the server.
 *
 * GET /exercises → ExerciseView[]
 * POST /exercises, PATCH /exercises/:id, PATCH /exercises/:id/preferences → ExerciseView
 */
export type ExerciseView = {
    id: string;
    name: string;
    description: string | null;
    category: ExerciseCategory;
    measureType: MeasureType;
    /** true = created by this user (editable), false = provided by the app. */
    isOwn: boolean;
    state: UserExerciseState;
    /** This user's usual rest, in seconds; the app default (90 s) when they set none. */
    defaultRestSeconds: number;
};

// ─── Request bodies ─────────────────────────────────────────────────────────

/** POST /exercises. An empty description is stored as null. */
export type CreateExercisePayload = {
    name: string;
    description?: string | null;
    category: ExerciseCategory;
    measureType: MeasureType;
};

/** PATCH /exercises/:id. Absent = unchanged; description null = cleared. */
export type UpdateExercisePayload = Partial<CreateExercisePayload>;

/** PATCH /exercises/:id/preferences. defaultRestSeconds null = back to the app default. */
export type ExercisePreferencesPayload = {
    defaultRestSeconds?: number | null;
    state?: UserExerciseState;
};
