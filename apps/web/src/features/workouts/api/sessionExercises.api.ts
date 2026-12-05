import type {
    AddSessionExercisePayload,
    Jsonify,
    ReorderSessionExercisesPayload,
    SessionExerciseView,
    UpdateSessionExercisePayload,
} from '@xiaotrack/contracts';
import { HttpMethod, request } from '@/shared/api';

/** Endpoints for the exercises inside a session: adding starts from the session, the rest from the exercise. */
export const sessionExercisesApi = {
    add: (sessionId: string, payload: AddSessionExercisePayload) =>
        request<Jsonify<SessionExerciseView>>(`/sessions/${sessionId}/exercises`, { method: HttpMethod.Post, body: payload }),

    reorder: (sessionId: string, payload: ReorderSessionExercisesPayload) =>
        request<void>(`/sessions/${sessionId}/exercises/order`, { method: HttpMethod.Patch, body: payload }),

    update: (id: string, payload: UpdateSessionExercisePayload) =>
        request<Jsonify<SessionExerciseView>>(`/session-exercises/${id}`, { method: HttpMethod.Patch, body: payload }),

    remove: (id: string) =>
        request<void>(`/session-exercises/${id}`, { method: HttpMethod.Delete }),
};
