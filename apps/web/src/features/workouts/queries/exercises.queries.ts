import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ExercisePreferencesPayload, UpdateExercisePayload } from '@xiaotrack/contracts';
import { exercisesApi } from '../api/exercises.api';
import { workoutsKeys } from './queryKeys';

/** The exercise catalogue, with the user's preferences. */
export function useExercises() {
    return useQuery({
        queryKey: workoutsKeys.exercises(),
        queryFn: ({ signal }) => exercisesApi.list(signal),
    });
}

/** Creates one of the user's own exercises. */
export function useCreateExercise() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: exercisesApi.create,
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.exercises() }),
    });
}

/** Renames or edits an exercise. Sessions show its current name, so they are refreshed too. */
export function useUpdateExercise() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: UpdateExercisePayload }) =>
            exercisesApi.update(id, payload),
        onSuccess: () => Promise.all([
            queryClient.invalidateQueries({ queryKey: workoutsKeys.exercises() }),
            queryClient.invalidateQueries({ queryKey: workoutsKeys.sessions() }),
        ]),
    });
}

/** Favourite, archived, default rest time. */
export function useSetExercisePreferences() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: ({ id, payload }: { id: string; payload: ExercisePreferencesPayload }) =>
            exercisesApi.setPreferences(id, payload),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: workoutsKeys.exercises() }),
    });
}
