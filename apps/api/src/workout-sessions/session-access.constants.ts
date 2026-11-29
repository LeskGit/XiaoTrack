import { SessionStatus } from "../generated/prisma/enums";


// What the caller wants to do; each action maps to the statuses that allow it
export const SessionAction = {
    EditInfo: "editInfo",
    EditPlan: "editPlan",
    Record: "record",
    DeleteSession: "deleteSession",
} as const;

export type SessionAction = typeof SessionAction[keyof typeof SessionAction];

// DONE is in no list: a finished session is frozen
export const ALLOWED_STATUSES: Record<SessionAction, readonly SessionStatus[]> = {
    editInfo: [SessionStatus.PLANNED, SessionStatus.IN_PROGRESS],
    editPlan: [SessionStatus.PLANNED],
    record: [SessionStatus.IN_PROGRESS],
    deleteSession: [SessionStatus.PLANNED, SessionStatus.IN_PROGRESS],
};