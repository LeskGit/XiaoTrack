import { UserExerciseState } from "../generated/prisma/enums";
import type { ExercisePreferences } from "./exercise-preferences.type";


/** Rest used when the user has set no preference on an exercise. */
export const DEFAULT_REST_SECONDS = 90;

/** What a user "has" on an exercise they never touched: no UserExercise row yet. */
export const NO_PREFERENCES: ExercisePreferences = {
    state: UserExerciseState.NONE,
    defaultRestSeconds: null,
};