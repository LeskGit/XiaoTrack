import { useMutation, useQueryClient } from '@tanstack/react-query';
import type {
    AddSessionExercisePayload,
    ReorderSessionExercisesPayload,
    UpdateSessionExercisePayload,
} from '@xiaotrack/contracts';
import { sessionExercisesApi } from '../api/sessionExercises.api';
import { refreshSessions } from './refreshSessions';

// These exercises only exist inside a session, so every write refreshes the sessions.

/** Adds an exercise to a session, with its empty sets. */
export function useAddSessionExercise() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ sessionId, payload }: { sessionId: string; payload: AddSessionExercisePayload }) =>
            sessionExercisesApi.add(sessionId, payload),
        ...refreshSessions(queryClient),
    });
}

export function useReorderSessionExercises() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ sessionId, payload }: { sessionId: string; payload: ReorderSessionExercisesPayload }) =>
            sessionExercisesApi.reorder(sessionId, payload),
        ...refreshSessions(queryClient),
    });
}

/** Rest time, instructions, notes, done or skipped. */
export function useUpdateSessionExercise() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateSessionExercisePayload }) =>
            sessionExercisesApi.update(id, payload),
        ...refreshSessions(queryClient),
    });
}

export function useRemoveSessionExercise() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: sessionExercisesApi.remove,
        ...refreshSessions(queryClient),
    });
}
