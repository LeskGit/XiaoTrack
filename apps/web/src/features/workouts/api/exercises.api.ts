import type {
    CreateExercisePayload,
    ExercisePreferencesPayload,
    ExerciseView,
    Jsonify,
    UpdateExercisePayload,
} from '@xiaotrack/contracts';
import { HttpMethod, request } from '@/shared/api';

/** Exercise catalogue endpoints: provided exercises and the user's own, with their preferences. */
export const exercisesApi = {
    list: (signal?: AbortSignal) =>
        request<Jsonify<ExerciseView>[]>('/exercises', { signal }),

    create: (payload: CreateExercisePayload) =>
        request<Jsonify<ExerciseView>>('/exercises', { method: HttpMethod.Post, body: payload }),

    update: (id: string, payload: UpdateExercisePayload) =>
        request<Jsonify<ExerciseView>>(`/exercises/${id}`, { method: HttpMethod.Patch, body: payload }),

    setPreferences: (id: string, payload: ExercisePreferencesPayload) =>
        request<Jsonify<ExerciseView>>(`/exercises/${id}/preferences`, { method: HttpMethod.Patch, body: payload }),
};
