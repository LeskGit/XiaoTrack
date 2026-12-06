import { ErrorKind } from './errorKind';

/** Default wording, one per kind. Record<ErrorKind, …>: a new kind without a message won't compile. */
export const defaultErrorMessages = {
    [ErrorKind.Network]: "Can't reach the server. Check your connection and try again.",
    [ErrorKind.Validation]: 'Some fields are invalid. Please check them and try again.',
    [ErrorKind.Unauthorized]: 'Your session has expired. Please log in again.',
    [ErrorKind.Forbidden]: "You don't have permission to do this.",
    [ErrorKind.NotFound]: "We couldn't find what you were looking for.",
    [ErrorKind.Conflict]: 'This conflicts with existing data.',
    [ErrorKind.Server]: 'Something went wrong on our side. Please try again later.',
    [ErrorKind.Unknown]: 'Something went wrong. Please try again.',
} as const satisfies Record<ErrorKind, string>;

/**
 * Per-situation wording: only the kinds whose meaning changes there.
 * Anything not listed falls back to `defaultErrorMessages`.
 */
export const situationErrorMessages = {
    login: {
        [ErrorKind.Unauthorized]: 'Invalid email or password.',
    },
    register: {
        [ErrorKind.Conflict]: 'This email is already in use.',
    },
    logout: {},
    sessionCheck: {},
    layoutSave: {},

    // Workouts: one situation per write, so the logs say which action failed
    sessionCreate: {},
    sessionUpdate: {},
    sessionRemove: {},
    sessionStart: {
        [ErrorKind.Conflict]: 'Another session is already in progress. Finish it before starting this one.',
    },
    sessionFinish: {},
    sessionReopen: {},
    sessionExerciseAdd: {
        [ErrorKind.Conflict]: "Archived exercises can't be added to a session.",
    },
    sessionExerciseReorder: {
        [ErrorKind.Validation]: "The order couldn't be saved. The session has changed, please try again.",
    },
    sessionExerciseUpdate: {},
    sessionExerciseRemove: {},
    setAdd: {},
    setUpdate: {},
    setRemove: {},
    exerciseCreate: {},
    exerciseUpdate: {
        [ErrorKind.Forbidden]: "Provided exercises can't be edited.",
        [ErrorKind.Conflict]: "The measure type can't change once the exercise is used in a session.",
    },
    exercisePreferences: {},

    // Workouts reads: the message shown in place of the screen's content
    sessionsFetch: {},
    sessionFetch: {
        [ErrorKind.NotFound]: "This session doesn't exist anymore.",
    },
    exercisesFetch: {},
} as const satisfies Record<string, Partial<Record<ErrorKind, string>>>;

/** The situations the app knows: getErrorMessage(error, 'lgoin') won't compile. */
export type ErrorSituation = keyof typeof situationErrorMessages;
