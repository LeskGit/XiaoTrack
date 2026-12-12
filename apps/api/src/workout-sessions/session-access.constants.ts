import { SessionStatus } from "../generated/prisma/enums";

// Sent by the service check and by the unique index that backs it
export const OTHER_SESSION_IN_PROGRESS = "Another session is already in progress";

// What the caller wants to do; each action maps to the statuses that allow it
export const SessionAction = {
    EditInfo: "editInfo",
    EditPlan: "editPlan",
    Record: "record",
    DeleteSession: "deleteSession",
    Start: "start",
    Finish: "finish",
    Reopen: "reopen",
} as const;

export type SessionAction = typeof SessionAction[keyof typeof SessionAction];

// DONE only allows reopen: a finished session is frozen
export const ALLOWED_STATUSES: Record<SessionAction, readonly SessionStatus[]> = {
    editInfo: [SessionStatus.PLANNED, SessionStatus.IN_PROGRESS],
    editPlan: [SessionStatus.PLANNED],
    record: [SessionStatus.IN_PROGRESS],
    deleteSession: [SessionStatus.PLANNED, SessionStatus.IN_PROGRESS],
    // Transitions
    start: [SessionStatus.PLANNED],
    finish: [SessionStatus.IN_PROGRESS],
    reopen: [SessionStatus.DONE],
};