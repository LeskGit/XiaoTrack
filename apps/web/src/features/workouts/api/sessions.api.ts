import type {
    CreateSessionPayload,
    FinishSessionPayload,
    Jsonify,
    SessionDetail,
    SessionSummary,
    SessionView,
    UpdateSessionPayload,
} from '@xiaotrack/contracts';
import { HttpMethod, request } from '@/shared/api';

/** Session endpoints: the list, one session with everything in it, and its status changes. */
export const sessionsApi = {
    list: (signal?: AbortSignal) =>
        request<Jsonify<SessionSummary>[]>('/sessions', { signal }),

    get: (id: string, signal?: AbortSignal) =>
        request<Jsonify<SessionDetail>>(`/sessions/${id}`, { signal }),

    create: (payload: CreateSessionPayload) =>
        request<Jsonify<SessionView>>('/sessions', { method: HttpMethod.Post, body: payload }),

    update: (id: string, payload: UpdateSessionPayload) =>
        request<Jsonify<SessionView>>(`/sessions/${id}`, { method: HttpMethod.Patch, body: payload }),

    remove: (id: string) =>
        request<void>(`/sessions/${id}`, { method: HttpMethod.Delete }),

    start: (id: string) =>
        request<Jsonify<SessionView>>(`/sessions/${id}/start`, { method: HttpMethod.Post }),

    finish: (id: string, payload: FinishSessionPayload) =>
        request<Jsonify<SessionView>>(`/sessions/${id}/finish`, { method: HttpMethod.Post, body: payload }),

    reopen: (id: string) =>
        request<Jsonify<SessionView>>(`/sessions/${id}/reopen`, { method: HttpMethod.Post }),
};
