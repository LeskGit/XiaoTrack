import type { MeasureType, SessionExerciseStatus, SessionStatus } from './enums';
import type { ExerciseView } from './exercises.types';

// Three levels, parent to child: the session, its exercises, their sets.
// Response types describe what the API service returns (with Date); the web reads Jsonify<…>.
// Units are raw: kg, seconds, metres.

// ═══ Session ════════════════════════════════════════════════════════════════

/**
 * A session on its own, without its exercises. ownerId never leaves the server.
 *
 * POST /sessions, PATCH /sessions/:id,
 * POST /sessions/:id/start, POST /sessions/:id/finish, POST /sessions/:id/reopen → SessionView
 */
export type SessionView = {
    id: string;
    /** Never empty: the server writes a default ("Workout Nov 27") when none is sent. */
    title: string;
    /** Changed only by start / finish / reopen, never by PATCH. */
    status: SessionStatus;
    /** Day only (midnight UTC); null = no date chosen. */
    scheduledDate: Date | null;
    startedAt: Date | null;
    endedAt: Date | null;
    /** 1 to 10, given at the end. */
    feeling: number | null;
    notes: string | null;
    createdAt: Date;
    updatedAt: Date;
};

/** One row of the list. GET /sessions → SessionSummary[] */
export type SessionSummary = SessionView & {
    exerciseCount: number;
};

/** One session with everything its screen needs, exercises and sets in order. GET /sessions/:id → SessionDetail */
export type SessionDetail = SessionView & {
    sessionExercises: SessionExerciseView[];
};

/** POST /sessions. No title = the server writes the default one. scheduledDate: 'YYYY-MM-DD'. */
export type CreateSessionPayload = {
    title?: string;
    scheduledDate?: string;
};

/** PATCH /sessions/:id. Absent = unchanged; scheduledDate null = date removed. */
export type UpdateSessionPayload = {
    title?: string;
    scheduledDate?: string | null;
};

/** POST /sessions/:id/finish. Both optional. */
export type FinishSessionPayload = {
    feeling?: number;
    notes?: string;
};

// ═══ Exercise in a session ══════════════════════════════════════════════════

/**
 * One exercise inside a session, with the exercise it points to and its sets in order.
 *
 * POST /sessions/:id/exercises, PATCH /session-exercises/:id → SessionExerciseView
 * (PATCH /sessions/:id/exercises/order and DELETE /session-exercises/:id → 204, no body)
 */
export type SessionExerciseView = {
    id: string;
    workoutSessionId: string;
    exerciseId: string;
    /** Order in the session, from 0. */
    position: number;
    status: SessionExerciseStatus;
    restSeconds: number;
    /** Cue written while planning. */
    instructions: string | null;
    /** Conclusion written when the exercise is validated. */
    notes: string | null;
    exercise: Pick<ExerciseView, 'id' | 'name' | 'category' | 'measureType'>;
    sessionSets: SessionSetView[];
};

/** POST /sessions/:id/exercises. setCount: 1 to 20, server default when absent. */
export type AddSessionExercisePayload = {
    exerciseId: string;
    setCount?: number;
};

/** PATCH /sessions/:id/exercises/order. Every exercise id of the session, in the new order. */
export type ReorderSessionExercisesPayload = {
    ids: string[];
};

/** PATCH /session-exercises/:id. Absent = unchanged; instructions / notes null = cleared. */
export type UpdateSessionExercisePayload = {
    restSeconds?: number;
    instructions?: string | null;
    notes?: string | null;
    status?: SessionExerciseStatus;
};

// ═══ Set ════════════════════════════════════════════════════════════════════

/**
 * One set: target and actual values side by side. Only the columns of its measureType are used,
 * the others stay null.
 *
 * POST /session-exercises/:id/sets, PATCH /session-sets/:id → SessionSetView
 * (DELETE /session-sets/:id → 204, no body)
 */
export type SessionSetView = {
    id: string;
    sessionExerciseId: string;
    /** Order within the exercise, from 0. */
    position: number;
    measureType: MeasureType;
    /** Exact target alone, or the low end of a range with targetRepsMax. */
    targetReps: number | null;
    targetRepsMax: number | null;
    /** Already a number (converted from Decimal by the server). 0 = bodyweight. */
    targetWeight: number | null;
    targetDuration: number | null;
    targetDistance: number | null;
    actualReps: number | null;
    actualWeight: number | null;
    actualDuration: number | null;
    actualDistance: number | null;
    /** Effort, 1 to 10. */
    rpe: number | null;
    notes: string | null;
    /** When the set was ticked off; null = not done. */
    completedAt: Date | null;
};

/** POST /session-exercises/:id/sets. All optional: absent or null = no target. Empty never means 0. */
export type SetTargetsPayload = {
    targetReps?: number | null;
    targetRepsMax?: number | null;
    targetWeight?: number | null;
    targetDuration?: number | null;
    targetDistance?: number | null;
};

/**
 * PATCH /session-sets/:id. Absent = unchanged; null = cleared.
 * completed true ticks the set off (empty actual values take the target), false unticks it.
 */
export type UpdateSetPayload = SetTargetsPayload & {
    actualReps?: number | null;
    actualWeight?: number | null;
    actualDuration?: number | null;
    actualDistance?: number | null;
    rpe?: number | null;
    notes?: string | null;
    completed?: boolean;
};
