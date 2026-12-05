/**
 * Every cache key of the Workouts domain, written once here and never by hand in a hook.
 * A session key starts with 'sessions', so invalidating sessions() also refreshes every open session.
 */
export const workoutsKeys = {
    sessions: () => ['sessions'] as const,
    session: (id: string) => ['sessions', id] as const,
    exercises: () => ['exercises'] as const,
};
