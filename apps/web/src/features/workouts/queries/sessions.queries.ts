import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { FinishSessionPayload, UpdateSessionPayload } from '@xiaotrack/contracts';
import { sessionsApi } from '../api/sessions.api';
import { workoutsKeys } from './queryKeys';

/** Every session, undated drafts first then the most recent, with its exercise count. */
export function useSessions() {
    return useQuery({
        queryKey: workoutsKeys.sessions(),
        queryFn: ({ signal }) => sessionsApi.list(signal),
    });
}

/** One session with its exercises and sets: the single read of a session screen. */
export function useSession(id: string) {
    return useQuery({
        queryKey: workoutsKeys.session(id),
        queryFn: ({ signal }) => sessionsApi.get(id, signal),
    });
}

export function useCreateSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: sessionsApi.create,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}

/** Title and scheduled date. */
export function useUpdateSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateSessionPayload }) =>
            sessionsApi.update(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}

export function useRemoveSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: sessionsApi.remove,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}

export function useStartSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: sessionsApi.start,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}

/** The server marks the exercises not done yet as skipped, hence the refetch. */
export function useFinishSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: FinishSessionPayload }) =>
            sessionsApi.finish(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}

/** Puts a finished session back in progress, to correct it. */
export function useReopenSession() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: sessionsApi.reopen,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
    });
}
