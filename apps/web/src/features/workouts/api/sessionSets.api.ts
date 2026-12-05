import type { Jsonify, SessionSetView, SetTargetsPayload, UpdateSetPayload } from '@xiaotrack/contracts';
import { HttpMethod, request } from '@/shared/api';

/** Endpoints for the sets of a session exercise: adding starts from the exercise, the rest from the set. */
export const sessionSetsApi = {
    add: (sessionExerciseId: string, payload: SetTargetsPayload) =>
        request<Jsonify<SessionSetView>>(`/session-exercises/${sessionExerciseId}/sets`, { method: HttpMethod.Post, body: payload }),

    update: (id: string, payload: UpdateSetPayload) =>
        request<Jsonify<SessionSetView>>(`/session-sets/${id}`, { method: HttpMethod.Patch, body: payload }),

    remove: (id: string) =>
        request<void>(`/session-sets/${id}`, { method: HttpMethod.Delete }),
};
