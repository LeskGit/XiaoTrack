import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { SetTargetsPayload, UpdateSetPayload } from '@xiaotrack/contracts';
import { sessionSetsApi } from '../api/sessionSets.api';
import { workoutsKeys } from './queryKeys';

// Sets only exist inside a session, so every write refreshes the sessions.

export function useAddSet() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ sessionExerciseId, payload }: { sessionExerciseId: string; payload: SetTargetsPayload }) =>
            sessionSetsApi.add(sessionExerciseId, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}

/** Targets, actual values, ticking or unticking. Ticking copies the targets into the empty actual values on the server. */
export function useUpdateSet() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateSetPayload }) =>
            sessionSetsApi.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}

export function useRemoveSet() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: sessionSetsApi.remove,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}
