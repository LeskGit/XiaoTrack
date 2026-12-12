import type { SessionStatus } from '@xiaotrack/contracts';

/** What a session status is called in the UI (screen reader labels, badges). A new status without a label won't compile. */
export const sessionStatusLabels = {
    PLANNED: 'Planned',
    IN_PROGRESS: 'In progress',
    DONE: 'Done',
    SKIPPED: 'Skipped',
} as const satisfies Record<SessionStatus, string>;
